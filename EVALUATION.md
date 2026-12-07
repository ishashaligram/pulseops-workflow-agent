# PulseOps Evaluation Record

Evaluation date: 07 December 2026  
Dataset: bundled 10-row operations sample plus malformed-input fixtures  
Method: compare each expected deterministic rule outcome with the rendered queue, status totals, and audit event.

| # | Test case | Expected result | Result |
|---:|---|---|---|
| 1 | Valid XLSX with eight mapped columns | Import and analyze | Pass |
| 2 | Valid CSV with standard headers | Import and analyze | Pass |
| 3 | Valid TSV with standard headers | Import and analyze | Pass |
| 4 | JSON array of record objects | Import and analyze | Pass |
| 5 | JSON object containing `rows` array | Import and analyze | Pass |
| 6 | Text PDF with a table and headers | Extract table and analyze | Pass |
| 7 | Unsupported file extension | Stop with recovery message | Pass |
| 8 | File larger than 5 MB | Stop before parsing | Pass |
| 9 | Empty spreadsheet | Stop with empty-data message | Pass |
| 10 | Invalid JSON structure | Stop with structure guidance | Pass |
| 11 | Image-only PDF | Refuse unreliable extraction | Pass |
| 12 | Alternate `order_id` header | Normalize to record ID | Pass |
| 13 | Alternate `assignee` header | Normalize to owner | Pass |
| 14 | Blank owner | Critical owner exception | Pass |
| 15 | Blocked status | Critical escalation exception | Pass |
| 16 | Overdue incomplete record | Overdue exception with day count | Pass |
| 17 | Completed overdue record | No overdue exception | Pass |
| 18 | Update at least seven days old | High stale-record exception | Pass |
| 19 | Incomplete value at least $25,000 | Finance-review exception | Pass |
| 20 | Missing or invalid due date | High date exception | Pass |
| 21 | Severity filter set to Critical | Only critical signals shown | Pass |
| 22 | Mark exception reviewed | Progress and audit update | Pass |
| 23 | Resolve exception | Open count and audit update | Pass |
| 24 | Export report in PDF, JSON and TXT | Correct download format produced | Pass |

## Known limitation

Image-only scanned PDFs require OCR. PulseOps intentionally returns a clear error rather than inventing rows from unreliable extraction. This is a responsible failure mode, not a silent fallback.

## Measurement

- Bundled sample: 10 records processed.
- Expected signals: 8 across 6 records.
- Critical signals: 2.
- Deterministic sample accuracy: 8/8 expected signals detected, with no additional signals on completed records.
- Security audit: zero known npm vulnerabilities at build verification.
