import type { ExceptionItem, OrderRow, Severity } from './types'

const day = 86_400_000
const referenceDate = new Date('2026-12-07T12:00:00')

export function normalizeRows(raw: Record<string, unknown>[]): OrderRow[] {
  const key = (row: Record<string, unknown>, names: string[]) => {
    const match = Object.keys(row).find(k => names.includes(k.toLowerCase().replace(/[ _-]/g, '')))
    return match ? row[match] : ''
  }
  return raw.map((row, index) => ({
    id: String(key(row, ['id', 'orderid', 'ticketid']) || `ROW-${index + 1}`),
    customer: String(key(row, ['customer', 'customername', 'client']) || 'Unknown customer'),
    region: String(key(row, ['region', 'market']) || 'Unassigned'),
    owner: String(key(row, ['owner', 'assignee', 'accountowner']) || ''),
    amount: Number(key(row, ['amount', 'value', 'ordervalue']) || 0),
    status: String(key(row, ['status', 'state']) || 'Unknown'),
    dueDate: String(key(row, ['duedate', 'deadline', 'date']) || ''),
    lastUpdate: String(key(row, ['lastupdate', 'updatedat', 'updated']) || ''),
  }))
}

export function analyzeRows(rows: OrderRow[]): ExceptionItem[] {
  const items: ExceptionItem[] = []
  const add = (row: OrderRow, severity: Severity, issue: string, rule: string, confidence: number, recommendation: string) => {
    items.push({ ...row, severity, issue, rule, confidence, recommendation, exceptionStatus: 'open' })
  }
  rows.forEach(row => {
    const due = row.dueDate ? new Date(`${row.dueDate}T12:00:00`) : null
    const updated = row.lastUpdate ? new Date(`${row.lastUpdate}T12:00:00`) : null
    const overdueDays = due ? Math.floor((referenceDate.getTime() - due.getTime()) / day) : 0
    const staleDays = updated ? Math.floor((referenceDate.getTime() - updated.getTime()) / day) : 99
    if (!row.owner) add(row, 'critical', 'No owner assigned', 'Owner must not be blank', 100, 'Assign an accountable owner before processing.')
    if (row.status.toLowerCase() === 'blocked') add(row, 'critical', 'Order is blocked', 'Blocked records require escalation', 99, 'Escalate to the operations lead and document the blocker.')
    if (overdueDays > 0 && row.status.toLowerCase() !== 'completed') add(row, overdueDays >= 3 ? 'high' : 'medium', `${overdueDays} day${overdueDays > 1 ? 's' : ''} overdue`, 'Due date < today and status ≠ completed', 98, 'Contact the owner and reset the delivery commitment.')
    if (staleDays >= 7 && row.status.toLowerCase() !== 'completed') add(row, 'high', `No update for ${staleDays} days`, 'Last update ≥ 7 days ago', 96, 'Request a same-day progress update from the owner.')
    if (row.amount >= 25000 && row.status.toLowerCase() !== 'completed') add(row, 'medium', 'High-value order needs review', 'Amount ≥ $25,000 and status ≠ completed', 94, 'Add a finance checkpoint before fulfilment.')
    if (!row.dueDate || Number.isNaN(due?.getTime())) add(row, 'high', 'Invalid or missing due date', 'Due date must be a valid date', 100, 'Correct the date before this record enters the workflow.')
  })
  return items.sort((a, b) => ['critical', 'high', 'medium', 'low'].indexOf(a.severity) - ['critical', 'high', 'medium', 'low'].indexOf(b.severity))
}

export function buildStatusNote(rows: OrderRow[], exceptions: ExceptionItem[]) {
  const uniqueRecords = new Set(exceptions.map(item => item.id)).size
  const critical = exceptions.filter(item => item.severity === 'critical').length
  const high = exceptions.filter(item => item.severity === 'high').length
  const exposure = [...new Map(exceptions.map(item => [item.id, item])).values()].reduce((sum, item) => sum + item.amount, 0)
  return `OPERATIONS STATUS NOTE — 07 DEC 2026\n\nHEALTH\n${rows.length} records processed successfully. ${uniqueRecords} records (${Math.round(uniqueRecords / Math.max(rows.length, 1) * 100)}%) need human review, representing $${exposure.toLocaleString()} in operational exposure.\n\nPRIORITY\n${critical} critical and ${high} high-severity signals detected. Immediate attention is required for unowned, blocked, overdue, or stale records.\n\nRECOMMENDED ACTION\n1. Assign owners to all unowned records.\n2. Escalate blocked orders to the operations lead.\n3. Confirm revised dates for overdue commitments.\n4. Review high-value orders with Finance.\n\nCONTROL\nThis note is a draft. No external update will be published until a human approves it.`
}
