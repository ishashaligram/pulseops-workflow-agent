# PulseOps — Explainable Workflow Automation Agent

PulseOps is an internship-ready prototype that reads an operations spreadsheet, validates its schema, flags exceptions with explainable rules, and drafts a structured status note behind a human approval gate.

## Technology stack

- **HTML5** application shell and accessible document structure
- **CSS3** responsive operations-control-room interface
- **React** component architecture and interactive workflow state
- **TypeScript** type-safe rules, records, and UI logic
- **JavaScript / Node.js** production server, health API, rules endpoint, and Server-Sent Events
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

## Expected spreadsheet fields

The mapper accepts common variants of these columns: `id`, `customer`, `region`, `owner`, `amount`, `status`, `dueDate`, and `lastUpdate`.

## Recruiter demo (2 minutes)

1. Start on Overview and explain the business problem in one sentence.
2. Import a spreadsheet or use the sample dataset, then run the workflow.
3. Open a priority exception and show the rule, evidence, confidence, and recommendation.
4. Mark it reviewed and show the decision in the Audit trail.
5. Open the Status note, explain the approval gate, approve it, and download the note.

## Portfolio evidence checklist

- Problem and approach documented: this README.
- Measurable output: processed rows, affected records, severity distribution, review progress.
- Evidence of checking: deterministic rules plus audit trail.
- Responsible use: local processing, no personal-data requirement, human approval before publishing.
- Error handling: guarded import with user-facing recovery messages.
- Clear communication: use the recruiter demo flow above for the requested screen recording.
