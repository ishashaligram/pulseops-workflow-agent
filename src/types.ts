export type Severity = 'critical' | 'high' | 'medium' | 'low'
export type ExceptionStatus = 'open' | 'reviewed' | 'resolved'

export interface OrderRow {
  id: string
  customer: string
  region: string
  owner: string
  amount: number
  status: string
  dueDate: string
  lastUpdate: string
}

export interface ExceptionItem extends OrderRow {
  severity: Severity
  issue: string
  rule: string
  confidence: number
  recommendation: string
  exceptionStatus: ExceptionStatus
}

export interface AuditEvent {
  id: number
  action: string
  detail: string
  time: string
  tone: 'neutral' | 'positive' | 'warning'
}
