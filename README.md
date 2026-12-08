# PulseOps — Explainable Workflow Automation Agent

🚀 **[Open the live application](https://pulseops-workflow-agent.vercel.app)**

PulseOps is an internship-ready prototype that reads an operations spreadsheet, validates its schema, flags exceptions with explainable rules, and drafts a structured status note behind a human approval gate.

## Video demo

▶️ **[Watch the 2-minute PDF workflow demo](demo/pulseops-demo.mp4)**

The silent walkthrough imports the included PDF dataset, filters and reviews exceptions, resolves a critical item, generates the status note, records human approval, and shows the resulting audit trail.

## Technology stack

- **HTML5** application shell and accessible document structure
- **CSS3** responsive operations-control-room interface
- **React** component architecture and interactive workflow state
- **TypeScript** type-safe rules, records, and UI logic
- **JavaScript / Node.js** production server, health API, rules endpoint, and serverless-safe health monitoring
- **Vite** development and optimized production builds

GitHub language statistics identify TypeScript, JavaScript, CSS, and HTML from the repository files. React and Node.js are a library and runtime rather than programming languages, so GitHub identifies them through `package.json` and the repository documentation.

## Why it stands out

- **Explainable triage:** every exception includes the triggering rule, evidence, confidence, and next action.
- **Human-in-the-loop:** generated notes remain drafts until an analyst explicitly approves them.
- **Local-first privacy:** spreadsheets are processed in the browser and are never uploaded.
- **Auditability:** agent actions and human decisions are time-stamped in an audit trail.
- **Defensive handling:** file type, file size, empty sheets, unreadable PDF tables, missing fields, and invalid dates fail safely.

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite. The app includes sample data, so the complete workflow is visible immediately. Import `.pdf`, `.xlsx`, `.csv`, `.tsv`, or `.json` by clicking or dragging a file onto the source area.

For the production Node.js application:

```bash
npm run build
npm start
```

The Node server hosts the built React app and exposes `/api/health`, `/api/rules`, and the `/api/events` real-time event stream.

## Internship requirement coverage

| Requirement | Evidence in PulseOps |
| --- | --- |
| Reads a spreadsheet | XLSX, CSV and TSV ingestion with flexible column mapping |
| Flags exceptions | Five deterministic rules with severity and confidence |
| Writes a status note | Structured note with TXT, JSON and PDF export |
| Tool use | Multi-format parsers, workflow engine and downloadable outputs |
| Structured output | Normalized records, review queue, report and JSON export |
| Error handling | File checks, empty-data protection and clear recovery messages |
| Human approval | An analyst must explicitly approve the report |
| Evidence of checking | Rule evidence, confidence, audit log and review decisions |
| Responsible use | Local processing with no automatic publication |
| Clear communication | Three-stage interface and two-minute demo flow |

PDF input supports text-based PDFs containing a table with column headers. Image-only scanned PDFs require OCR and fail clearly rather than returning unreliable data.

### Included PDF demo file

Use [`sample-data/pulseops-demo-orders.pdf`](sample-data/pulseops-demo-orders.pdf) to demonstrate the PDF workflow. It contains six synthetic operational records and produces seven expected signals, including a missing owner, blocked order, stale update, overdue records, and high-value reviews. Click **Import data**, select the PDF, and PulseOps analyzes it automatically.

## Expected spreadsheet fields

The mapper accepts common variants of these columns: `id`, `customer`, `region`, `owner`, `amount`, `status`, `dueDate`, and `lastUpdate`.

## Recruiter demo recording (2 minutes)

> The demo contains no narration, captions, music, or editor overlays. The product interface and the workflow diagram below explain every recorded action.

### Before recording

1. Run `npm start` and open `http://localhost:4319`.
2. Use a 16:9 browser window at 100% zoom.
3. Close unrelated tabs and disable notification pop-ups.
4. Keep `orders_december.xlsx` sample data visible; no file preparation is required.
5. Begin recording on the **Exception workspace** screen.

### Demo workflow diagram

```mermaid
flowchart LR
    A[Exception workspace] -->|Run checks| B[Validate source]
    B --> C[Critical filter]
    C --> D[Inspect rule evidence]
    D -->|Mark reviewed| E[Progress updates]
    E --> F[Select blocked order]
    F -->|Resolve exception| G[Open counts update]
    G --> H[Open status note]
    H -->|Human approval| I[Approved output]
    I --> J[PDF / JSON / TXT]
    J --> K[Audit trail]
```

The flow proves the complete Task 4 loop: **source → validation → exception → evidence → human decision → structured output → audit record**.

### Silent recording sequence

| Time | Exact screen action | What the viewer can observe |
| --- | --- | --- |
| 0:00-0:08 | Hold on the complete **Exception workspace**. | Connected source, record totals, critical count, exposed value, review queue and output panel. |
| 0:08-0:18 | Move the pointer slowly across the four headline metrics. | The scope and current operational risk are visible without explanation. |
| 0:18-0:28 | Click **Run checks** and wait for the success notification. | A real workflow run completes and refreshes the interface. |
| 0:28-0:36 | Click the **Critical** filter. | The queue reduces from all signals to the two highest-priority signals. |
| 0:36-0:49 | Click **No owner assigned**. Point to the rule, confidence, owner value and recommendation. | The flag is transparent and supported by visible record evidence. |
| 0:49-0:58 | Click **Mark reviewed** and pause. | Review progress changes immediately and the decision is recorded. |
| 0:58-1:06 | Click **All**, then select **Order is blocked**. | The full queue returns and a second critical scenario is selected. |
| 1:06-1:15 | Click **Resolve exception** and pause. | The record state and operational totals update in real time. |
| 1:15-1:25 | Click **Open full note**. Slowly move over the note and approval guardrail. | The exception data has become a structured draft report. |
| 1:25-1:35 | Click **Approve note** and pause on the Approved state. | The human-in-the-loop publishing control is demonstrated. |
| 1:35-1:44 | Point to **PDF**, **JSON**, and **TXT**. | The same output supports people and downstream systems. |
| 1:44-1:50 | Close the note using **X**. | The main workspace returns. |
| 1:50-1:57 | Click the **Activity log** icon in the left rail. | The governance view opens. |
| 1:57-2:05 | Move slowly across the latest audit events and end the recording. | Automated checks and human decisions are time-stamped and traceable. |

### Optional format demonstration

If you have another 15 seconds, return to the workspace and click the dashed **Connected source** area. Show that the picker accepts PDF, XLSX, CSV, TSV, and JSON. Cancel the picker without uploading personal data.

### Recording tips

- Move the pointer slowly and pause briefly after every click.
- Do not scroll rapidly; the three-column workspace is designed to remain visible in one frame.
- Keep the pointer on the evidence fields long enough for viewers to read them.
- Do not claim scanned PDF support. Text-based PDF tables are supported; image-only PDFs need OCR.
- Keep the final recording between 1:50 and 2:10.

#### Silent recording rules

- Use only straight cuts or very short fades; avoid decorative transitions.
- Show each click with a subtle cursor highlight if the recorder supports it.
- Do not open the operating-system file picker during the main two-minute recording.
- Do not add captions, narration, music, or decorative overlays.
- Keep the final recording between 1:55 and 2:10.

## Portfolio evidence checklist

- Problem and approach documented: this README.
- Measurable output: processed rows, affected records, severity distribution, review progress.
- Evidence of checking: deterministic rules plus audit trail.
- Responsible use: local processing, no personal-data requirement, human approval before publishing.
- Error handling: guarded import with user-facing recovery messages.
- Clear communication: use the recruiter demo flow above for the requested screen recording.
