import { useEffect, useMemo, useRef, useState } from 'react'
import { readSheet } from 'read-excel-file/browser'
import { Activity, ArrowRight, Bot, Check, CheckCircle2, ChevronRight, Circle, Download, FileSpreadsheet, History, LayoutGrid, ListFilter, LockKeyhole, Pause, Play, RefreshCw, Search, ShieldCheck, Sparkles, Upload, UserRoundCheck, X, Zap } from 'lucide-react'
import { sampleRows } from './data'
import { analyzeRows, buildStatusNote, normalizeRows } from './engine'
import type { AuditEvent, ExceptionItem, ExceptionStatus, OrderRow, Severity } from './types'

type View = 'workspace' | 'activity'
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
const severityOrder: Severity[] = ['critical', 'high', 'medium', 'low']

export default function App() {
  const [rows, setRows] = useState<OrderRow[]>(sampleRows)
  const [exceptions, setExceptions] = useState<ExceptionItem[]>(() => analyzeRows(sampleRows))
  const [selectedKey, setSelectedKey] = useState('')
  const [filter, setFilter] = useState<'all' | Severity>('all')
  const [query, setQuery] = useState('')
  const [view, setView] = useState<View>('workspace')
  const [live, setLive] = useState(true)
  const [backendConnected, setBackendConnected] = useState(false)
  const [running, setRunning] = useState(false)
  const [approved, setApproved] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [fileName, setFileName] = useState('orders_december.xlsx')
  const [lastSync, setLastSync] = useState(now())
  const [toast, setToast] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const [audit, setAudit] = useState<AuditEvent[]>([
    { id: 3, action: 'Exception scan completed', detail: '5 business rules evaluated across 10 records', time: now(), tone: 'positive' },
    { id: 2, action: 'Schema verified', detail: '8 expected fields mapped successfully', time: now(), tone: 'positive' },
    { id: 1, action: 'Workspace initialized', detail: 'Sample operations dataset loaded locally', time: now(), tone: 'neutral' },
  ])

  const keyFor = (item: ExceptionItem) => `${item.id}:${item.issue}`
  const visible = useMemo(() => exceptions.filter(item =>
    (filter === 'all' || item.severity === filter) && `${item.id} ${item.customer} ${item.issue} ${item.owner}`.toLowerCase().includes(query.toLowerCase()),
  ), [exceptions, filter, query])
  const selected = exceptions.find(item => keyFor(item) === selectedKey) || visible[0] || null
  const openItems = exceptions.filter(item => item.exceptionStatus === 'open')
  const affected = new Set(openItems.map(item => item.id)).size
  const critical = openItems.filter(item => item.severity === 'critical').length
  const reviewed = exceptions.filter(item => item.exceptionStatus !== 'open').length
  const progress = Math.round(reviewed / Math.max(exceptions.length, 1) * 100)
  const exposure = [...new Map(openItems.map(item => [item.id, item])).values()].reduce((sum, item) => sum + item.amount, 0)
  const report = useMemo(() => buildStatusNote(rows, exceptions), [rows, exceptions])

  useEffect(() => {
    if (!live) return
    let cancelled = false
    const checkHealth = async () => {
      try {
        const response = await fetch('/api/health', { cache: 'no-store' })
        if (!response.ok) throw new Error('Health check failed')
        if (!cancelled) { setBackendConnected(true); setLastSync(now()) }
      } catch {
        if (!cancelled) setBackendConnected(false)
      }
    }
    void checkHealth()
    const interval = window.setInterval(checkHealth, 15000)
    return () => { cancelled = true; window.clearInterval(interval); setBackendConnected(false) }
  }, [live])

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const addAudit = (action: string, detail: string, tone: AuditEvent['tone'] = 'neutral') => setAudit(items => [{ id: Date.now(), action, detail, time: now(), tone }, ...items])

  async function runWorkflow(inputRows = rows, source = fileName) {
    setRunning(true)
    await new Promise(resolve => window.setTimeout(resolve, 800))
    const result = analyzeRows(inputRows)
    setExceptions(result); setSelectedKey(result[0] ? keyFor(result[0]) : ''); setApproved(false); setLastSync(now()); setRunning(false)
    addAudit('Workflow run completed', `${inputRows.length} rows checked; ${result.length} explainable signals found`, 'positive')
    notify(`${source} analyzed successfully`)
  }

  async function importFile(file?: File) {
    if (!file) return
    try {
      if (file.size > 5_000_000) throw new Error('File exceeds the safe 5 MB limit')
      if (!/\.(xlsx|csv|tsv|json|pdf)$/i.test(file.name)) throw new Error('Use PDF, XLSX, CSV, TSV, or JSON')
      let records: Record<string, unknown>[]
      if (/\.pdf$/i.test(file.name)) records = rowsToRecords(await parsePdfTable(file))
      else if (/\.json$/i.test(file.name)) records = parseJsonRecords(await file.text())
      else if (/\.xlsx$/i.test(file.name)) records = rowsToRecords((await readSheet(file)).map(row => row.map(cell => cell ?? '')))
      else records = rowsToRecords(parseDelimited(await file.text(), /\.tsv$/i.test(file.name) ? '\t' : ','))
      const parsed = normalizeRows(records)
      if (!parsed.length) throw new Error('No data rows were found in the first sheet')
      setRows(parsed); setFileName(file.name); addAudit('New source connected', `${file.name} imported with ${parsed.length} records`)
      await runWorkflow(parsed, file.name)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The file could not be read'
      addAudit('Import stopped safely', message, 'warning'); notify(message)
    } finally { if (fileInput.current) fileInput.current.value = '' }
  }

  function changeStatus(item: ExceptionItem, status: ExceptionStatus) {
    setExceptions(items => items.map(entry => keyFor(entry) === keyFor(item) ? { ...entry, exceptionStatus: status } : entry))
    addAudit(`Record ${status}`, `${item.id} · ${item.issue}`, status === 'resolved' ? 'positive' : 'neutral'); notify(`${item.id} marked ${status}`)
  }

  async function exportReport(format: 'txt' | 'json' | 'pdf') {
    if (format === 'pdf') {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ unit: 'pt', format: 'a4' }); doc.setFillColor(23, 43, 56); doc.rect(0, 0, 595, 82, 'F'); doc.setTextColor(255); doc.setFontSize(20); doc.text('PulseOps Operations Note', 42, 49); doc.setTextColor(45); doc.setFontSize(10)
      const lines = doc.splitTextToSize(report, 510); doc.text(lines, 42, 116, { lineHeightFactor: 1.55 }); doc.save('pulseops-operations-note.pdf')
    } else {
      const body = format === 'json' ? JSON.stringify({ generatedAt: new Date().toISOString(), approved, source: fileName, summary: report, exceptions }, null, 2) : report
      const blob = new Blob([body], { type: format === 'json' ? 'application/json' : 'text/plain;charset=utf-8' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a')
      anchor.href = url; anchor.download = `pulseops-operations-note.${format}`; anchor.click(); URL.revokeObjectURL(url)
    }
    addAudit('Status note exported', `${format.toUpperCase()} ${approved ? 'approved note' : 'draft'} downloaded`, 'positive'); notify(`${format.toUpperCase()} report downloaded`)
  }

  return <div className="ops-app">
    <aside className="rail"><div className="rail-logo"><Zap/></div><div className="rail-nav"><button className={view === 'workspace' ? 'active' : ''} onClick={() => setView('workspace')} title="Operations workspace"><LayoutGrid/></button><button className={view === 'activity' ? 'active' : ''} onClick={() => setView('activity')} title="Activity log"><History/></button></div><div className="rail-user">IS</div></aside>
    <div className="ops-page">
      <header className="command-bar"><div className="product"><strong>PulseOps</strong><span>Operations exception control</span></div><div className="command-actions"><div className={`live-state ${live ? 'on' : ''}`}><i/><span>{live ? (backendConnected ? 'API connected' : 'Session live') : 'Session paused'}</span><button onClick={() => setLive(value => !value)}>{live ? <Pause/> : <Play/>}</button></div><span className="privacy"><LockKeyhole/> Runs locally</span><input ref={fileInput} hidden type="file" accept=".pdf,.xlsx,.csv,.tsv,.json" onChange={event => importFile(event.target.files?.[0])}/><button className="btn ghost" onClick={() => fileInput.current?.click()}><Upload/> Import data</button><button className="btn primary" disabled={running} onClick={() => runWorkflow()}>{running ? <RefreshCw className="spin"/> : <Sparkles/>}{running ? 'Checking…' : 'Run checks'}</button></div></header>
      {view === 'workspace' ? <main className="workspace">
        <section className="workspace-head"><div><span className="overline">CONTROL ROOM / LIVE OPERATIONS</span><h1>Exception workspace</h1><p>Import operational data, inspect evidence, and record accountable decisions.</p></div><div className={`drop-source ${dragging ? 'dragging' : ''}`} onDragOver={event => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={event => { event.preventDefault(); setDragging(false); importFile(event.dataTransfer.files[0]) }} onClick={() => fileInput.current?.click()}><div className="drop-icon"><FileSpreadsheet/></div><div><span>{dragging ? 'Drop to process' : 'Connected source'}</span><strong>{fileName}</strong><small>PDF · XLSX · CSV · TSV · JSON</small></div><Upload/></div></section>
        <section className="signal-strip"><Signal label="Records checked" value={String(rows.length)} detail="Schema valid" tone="neutral"/><Signal label="Open records" value={String(affected)} detail={`${openItems.length} total signals`} tone="warning"/><Signal label="Critical" value={String(critical)} detail="Act now" tone="danger"/><Signal label="Value exposed" value={`$${Math.round(exposure / 1000)}k`} detail="Across open records" tone="violet"/><div className="progress-signal"><div><span>Review progress</span><strong>{progress}%</strong></div><div className="progress-track"><i style={{ width: `${progress}%` }}/></div><small>{reviewed} of {exceptions.length} decisions recorded</small></div></section>
        <section className="workbench">
          <div className="queue-pane"><PaneHead number="01" title="Review queue" meta="Highest impact first" count={visible.length}/><div className="queue-tools"><label><Search/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search orders, customers…"/></label><div className="severity-tabs"><ListFilter/>{(['all', ...severityOrder] as const).map(level => <button key={level} className={filter === level ? 'active' : ''} onClick={() => setFilter(level)}>{level}</button>)}</div></div><div className="queue-list">{visible.map(item => <button key={keyFor(item)} className={`queue-item ${selected && keyFor(selected) === keyFor(item) ? 'selected' : ''}`} onClick={() => setSelectedKey(keyFor(item))}><span className={`priority-bar ${item.severity}`}/><div className="queue-main"><div><strong>{item.issue}</strong><Severity level={item.severity}/></div><p>{item.id} · {item.customer}</p><div className="queue-meta"><span>{item.owner || 'Owner missing'}</span><span>${item.amount.toLocaleString()}</span><span className={`state ${item.exceptionStatus}`}>{item.exceptionStatus}</span></div></div><ChevronRight/></button>)}{!visible.length && <Empty/>}</div></div>
          <div className="decision-pane">{selected ? <><PaneHead number="02" title="Decision panel" meta="Explainable evidence"/><div className="record-title"><div><Severity level={selected.severity}/><span>{selected.confidence}% rule confidence</span></div><h2>{selected.issue}</h2><p>{selected.id} · {selected.customer}</p></div><div className="why-block"><div className="why-icon"><Bot/></div><div><span>WHY IT WAS FLAGGED</span><strong>{selected.rule}</strong><p>The rule matched this record’s current values. No external data or hidden reasoning was used.</p></div></div><div className="fact-grid"><Fact label="Current status" value={selected.status}/><Fact label="Owner" value={selected.owner || 'Unassigned'} alert={!selected.owner}/><Fact label="Order value" value={`$${selected.amount.toLocaleString()}`}/><Fact label="Due date" value={selected.dueDate || 'Missing'} alert={!selected.dueDate}/></div><div className="next-action"><span><Sparkles/> RECOMMENDED ACTION</span><p>{selected.recommendation}</p></div><div className="decision-actions"><button className="btn ghost" onClick={() => changeStatus(selected, 'reviewed')}><UserRoundCheck/> Mark reviewed</button><button className="btn primary" onClick={() => changeStatus(selected, 'resolved')}><Check/> Resolve exception</button></div></> : <div className="empty-decision"><Circle/><h2>Select an exception</h2><p>Choose a record to inspect its evidence.</p></div>}</div>
          <aside className="output-pane"><PaneHead number="03" title="Output" meta="Human controlled"/><div className="report-card"><div className="report-top"><div><Activity/><span>STATUS NOTE</span></div><em className={approved ? 'approved' : ''}>{approved ? 'Approved' : 'Draft'}</em></div><h3>Operations review</h3><p>{affected} records require attention. {critical} critical signals should be handled first.</p><div className="report-stats"><div><strong>{openItems.length}</strong><span>Open signals</span></div><div><strong>{progress}%</strong><span>Reviewed</span></div></div><button onClick={() => setReportOpen(true)}>Open full note <ArrowRight/></button></div><div className="control-note"><ShieldCheck/><div><strong>Approval guardrail</strong><p>Nothing is sent or published automatically.</p></div></div><div className="sync-card"><div><i className={live ? 'pulse' : ''}/><span>{live ? 'Watching for changes' : 'Live checks paused'}</span></div><small>Last sync · {lastSync}</small></div><div className="mini-log"><div className="mini-log-title"><History/><span>Latest activity</span></div>{audit.slice(0, 3).map(event => <div className="mini-event" key={event.id}><i className={event.tone}/><div><strong>{event.action}</strong><span>{event.time}</span></div></div>)}<button onClick={() => setView('activity')}>View full audit trail</button></div></aside>
        </section>
      </main> : <main className="activity-view"><div className="activity-title"><div><span className="overline">GOVERNANCE</span><h1>Activity & audit trail</h1><p>Every automated check and human decision, in one transparent timeline.</p></div><button className="btn ghost" onClick={() => setView('workspace')}><ArrowRight className="back-arrow"/> Back to workspace</button></div><div className="audit-layout"><section className="audit-list"><div className="audit-banner"><ShieldCheck/><div><strong>Traceability active</strong><span>All processing remains in this browser session.</span></div></div>{audit.map(event => <div className="audit-row" key={event.id}><div className={`audit-dot ${event.tone}`}/><div><strong>{event.action}</strong><p>{event.detail}</p></div><time>{event.time}</time></div>)}</section><aside><h3>Run summary</h3><Fact label="Source" value={fileName}/><Fact label="Rules evaluated" value="5"/><Fact label="Records checked" value={String(rows.length)}/><Fact label="Decisions recorded" value={String(reviewed)}/></aside></div></main>}
    </div>
    {reportOpen && <div className="modal-layer" onMouseDown={() => setReportOpen(false)}><section className="report-modal" onMouseDown={event => event.stopPropagation()}><div className="modal-head"><div><span><Bot/> GENERATED OUTPUT</span><h2>Operations status note</h2></div><button onClick={() => setReportOpen(false)}><X/></button></div><pre>{report}</pre><div className="approval-box"><ShieldCheck/><div><strong>Human approval required</strong><span>Confirm the note only after reviewing its contents.</span></div></div><div className="modal-actions"><div className="export-group"><button className="btn ghost" onClick={() => exportReport('pdf')}><Download/> PDF</button><button className="btn ghost" onClick={() => exportReport('json')}>JSON</button><button className="btn ghost" onClick={() => exportReport('txt')}>TXT</button></div><button className="btn primary" disabled={approved} onClick={() => { setApproved(true); addAudit('Status note approved', 'Human approval recorded for internal distribution', 'positive'); notify('Approval recorded') }}>{approved ? <CheckCircle2/> : <UserRoundCheck/>}{approved ? 'Approved' : 'Approve note'}</button></div></section></div>}
    {toast && <div className="toast"><CheckCircle2/>{toast}</div>}
  </div>
}

function PaneHead({ number, title, meta, count }: { number: string, title: string, meta: string, count?: number }) { return <div className="pane-head"><div><span>{number}</span><h2>{title}</h2>{count !== undefined && <em>{count}</em>}</div><small>{meta}</small></div> }
function Signal({ label, value, detail, tone }: { label: string, value: string, detail: string, tone: string }) { return <div className={`signal ${tone}`}><span>{label}</span><strong>{value}</strong><small>{detail}</small></div> }
function Severity({ level }: { level: Severity }) { return <span className={`severity-pill ${level}`}><i/>{level}</span> }
function Fact({ label, value, alert }: { label: string, value: string, alert?: boolean }) { return <div className={`fact ${alert ? 'alert' : ''}`}><span>{label}</span><strong>{value}</strong></div> }
function Empty() { return <div className="empty-state"><CheckCircle2/><strong>No matching exceptions</strong><p>Adjust the search or severity filter.</p></div> }

function rowsToRecords(table: unknown[][]): Record<string, unknown>[] {
  if (table.length < 2) return []
  const headers = table[0].map((cell, index) => String(cell || `column_${index + 1}`).trim())
  return table.slice(1).filter(row => row.some(cell => String(cell).trim())).map(row => Object.fromEntries(headers.map((header, index) => { const value = row[index]; return [header, value instanceof Date ? value.toISOString().slice(0, 10) : value ?? ''] })))
}
function parseDelimited(text: string, delimiter: ',' | '\t'): string[][] {
  const rows: string[][] = []; let row: string[] = [], field = '', quoted = false
  for (let i = 0; i < text.length; i++) { const char = text[i]; if (char === '"' && quoted && text[i + 1] === '"') { field += '"'; i++ } else if (char === '"') quoted = !quoted; else if (char === delimiter && !quoted) { row.push(field.trim()); field = '' } else if ((char === '\n' || char === '\r') && !quoted) { if (char === '\r' && text[i + 1] === '\n') i++; row.push(field.trim()); if (row.some(Boolean)) rows.push(row); row = []; field = '' } else field += char }
  row.push(field.trim()); if (row.some(Boolean)) rows.push(row); return rows
}

function parseJsonRecords(text: string): Record<string, unknown>[] {
  const parsed: unknown = JSON.parse(text)
  const rows = Array.isArray(parsed) ? parsed : typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as { rows?: unknown[] }).rows) ? (parsed as { rows: unknown[] }).rows : []
  if (!rows.length || rows.some(row => typeof row !== 'object' || row === null || Array.isArray(row))) throw new Error('JSON must contain an array of record objects')
  return rows as Record<string, unknown>[]
}

async function parsePdfTable(file: File): Promise<unknown[][]> {
  const pdfjs = await import('pdfjs-dist')
  const { default: pdfWorker } = await import('pdfjs-dist/build/pdf.worker.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker
  const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise
  const lines: Array<Array<{ x: number, text: string }>> = []
  for (let pageNumber = 1; pageNumber <= Math.min(document.numPages, 20); pageNumber++) {
    const page = await document.getPage(pageNumber); const content = await page.getTextContent(); const grouped = new Map<number, Array<{ x: number, text: string }>>()
    for (const item of content.items) { if (!('str' in item) || !item.str.trim()) continue; const y = Math.round(item.transform[5] / 3) * 3; const row = grouped.get(y) || []; row.push({ x: item.transform[4], text: item.str.trim() }); grouped.set(y, row) }
    for (const row of [...grouped.entries()].sort((a, b) => b[0] - a[0]).map(([, tokens]) => tokens.sort((a, b) => a.x - b.x))) lines.push(row)
  }
  const headerIndex = lines.findIndex(tokens => {
    const labels = tokens.map(token => token.text.toLowerCase())
    return labels.includes('id') && labels.includes('customer') && labels.includes('status')
  })
  if (headerIndex < 0) throw new Error('No table header row was found in this PDF')
  const headers = lines[headerIndex]
  const table: unknown[][] = [headers.map(token => token.text)]
  for (const tokens of lines.slice(headerIndex + 1)) {
    const row = Array(headers.length).fill('') as string[]
    for (const token of tokens) {
      let column = 0
      headers.forEach((header, index) => { if (token.x >= header.x - 3) column = index })
      row[column] = row[column] ? `${row[column]} ${token.text}` : token.text
    }
    if (row[0] && /^[-A-Z0-9]+$/i.test(row[0])) table.push(row)
  }
  if (table.length < 2) throw new Error('No readable table was found in this PDF. Use a text-based PDF with column headers.')
  return table
}
