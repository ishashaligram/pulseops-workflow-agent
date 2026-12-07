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

## Recruiter demo recording (2 minutes)

> This demo is designed to work without narration. Add the short caption shown for each step as an editor overlay, or use the provided interface labels when overlays are unavailable.

### Before recording

1. Run `npm start` and open `http://localhost:4319`.
2. Use a 16:9 browser window at 100% zoom.
3. Close unrelated tabs and disable notification pop-ups.
4. Keep `orders_december.xlsx` sample data visible; no file preparation is required.
5. Begin recording on the **Exception workspace** screen.

### Click-by-click script

| Time | Click or action | What to say |
| --- | --- | --- |
| 0:00-0:12 | Do not click yet. Point to **Records checked**, **Open records**, **Critical**, and **Value exposed**. | “PulseOps turns operational spreadsheets into an explainable exception queue. This sample has ten records, six affected orders, and two critical signals.” |
| 0:12-0:25 | Click **Run checks** in the top-right corner. | “The workflow normalizes the source and evaluates five deterministic business rules. It does not send the file to an external service.” |
| 0:25-0:38 | In **Review queue**, click **Critical**, then click the **No owner assigned** record. | “Analysts can filter by severity. Every flag shows the exact rule, confidence, source values, and recommended action instead of giving a black-box answer.” |
| 0:38-0:52 | Point to **Why it was flagged**, **Owner: Unassigned**, and **Recommended action**. | “This record was flagged because its owner is blank. The recommendation is to assign accountability before processing.” |
| 0:52-1:04 | Click **Mark reviewed**. Point to the changed review percentage. | “A human records the decision. Review progress updates immediately, and the action is written to the audit trail.” |
| 1:04-1:14 | Click **All**, then select **Order is blocked**. Click **Resolve exception**. | “A reviewer can also resolve a signal. Open counts and the selected record state update in real time.” |
| 1:14-1:28 | Click **Open full note** in the right-hand Output panel. | “PulseOps converts the findings into a structured operations note, but keeps it as a draft behind a human approval guardrail.” |
| 1:28-1:38 | Click **Approve note**. Do not download unless you want to demonstrate the file. | “Nothing is published automatically. An analyst must explicitly approve the output.” |
| 1:38-1:48 | Point to the **PDF**, **JSON**, and **TXT** export buttons. Close the note with **X**. | “The approved note is available in human-readable PDF and machine-readable JSON or text formats.” |
| 1:48-1:57 | Click the **Activity log** clock icon in the narrow left rail. | “Every automated check and human decision is time-stamped for traceability.” |
| 1:57-2:00 | End on the audit trail. | “PulseOps is a local-first, explainable workflow agent with structured output, safe errors, and human control.” |

### Optional format demonstration

If you have another 15 seconds, return to the workspace and click the dashed **Connected source** area. Show that the picker accepts PDF, XLSX, CSV, TSV, and JSON. Cancel the picker without uploading personal data.

### Recording tips

- Move the pointer slowly and pause briefly after every click.
- Do not scroll rapidly; the three-column workspace is designed to remain visible in one frame.
- Avoid saying “AI predicts.” The current prototype uses transparent deterministic rules.
- Do not claim scanned PDF support. Text-based PDF tables are supported; image-only PDFs need OCR.
- Keep the final recording between 1:50 and 2:10.

### Silent click-only workflow

| Time | Screen action | On-screen caption |
| --- | --- | --- |
| 0:00-0:06 | Start on the complete **Exception workspace**. Keep the pointer still. | `PulseOps - Explainable workflow automation` |
| 0:06-0:13 | Move slowly across **Records checked**, **Open records**, **Critical**, and **Value exposed**. | `Operational risk, summarized instantly` |
| 0:13-0:22 | Click **Run checks** and wait for the success notification. | `1. Validate and analyze the source` |
| 0:22-0:29 | Click the **Critical** severity filter. Pause on the two resulting records. | `2. Prioritize critical exceptions` |
| 0:29-0:40 | Click **No owner assigned**. Move the pointer to **Why it was flagged** and then **Owner: Unassigned**. | `Every flag includes evidence and confidence` |
| 0:40-0:49 | Move the pointer to **Recommended action**, then click **Mark reviewed**. | `3. Review the recommended action` |
| 0:49-0:55 | Pause while the review percentage changes. | `Human decisions update progress in real time` |
| 0:55-1:02 | Click **All**, then click **Order is blocked**. | `One queue for every operational risk` |
| 1:02-1:10 | Click **Resolve exception** and pause on the updated state. | `4. Resolve and record the decision` |
| 1:10-1:18 | Click **Open full note** in the Output panel. | `5. Generate a structured status note` |
| 1:18-1:28 | Slowly move over the generated note and approval guardrail. | `Draft output stays behind human approval` |
| 1:28-1:36 | Click **Approve note**. Pause on the Approved state. | `6. Human approval required` |
| 1:36-1:44 | Point to **PDF**, **JSON**, and **TXT** without downloading. | `Export for people and systems` |
| 1:44-1:49 | Close the note using **X**. | No caption |
| 1:49-1:55 | Click the **Activity log** icon in the left rail. | `7. Inspect the complete audit trail` |
| 1:55-2:00 | Slowly move over the latest audit events, then stop. | `Local-first. Explainable. Auditable.` |

#### Silent recording rules

- Use only straight cuts or very short fades; avoid decorative transitions.
- Keep each caption to one line and place it in the lower-left corner without covering controls.
- Use a plain font such as Inter or Arial, white text, and a dark translucent background.
- Show each click with a subtle cursor highlight if the recorder supports it.
- Do not open the operating-system file picker during the main two-minute recording.
- Do not include music unless the internship instructions explicitly allow it.

## Portfolio evidence checklist

- Problem and approach documented: this README.
- Measurable output: processed rows, affected records, severity distribution, review progress.
- Evidence of checking: deterministic rules plus audit trail.
- Responsible use: local processing, no personal-data requirement, human approval before publishing.
- Error handling: guarded import with user-facing recovery messages.
- Clear communication: use the recruiter demo flow above for the requested screen recording.
