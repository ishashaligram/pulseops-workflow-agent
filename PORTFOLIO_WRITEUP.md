# PulseOps - Portfolio Write-up

## Problem

Operations teams repeatedly inspect spreadsheets to find blocked, overdue, stale, unowned, or financially sensitive records. Manual checking is slow, inconsistent, and difficult to audit.

## Approach

PulseOps imports common business-data formats, normalizes their columns, applies five transparent rules, and ranks the resulting exceptions. An analyst sees the rule evidence and recommendation before recording a review or resolution. The app then drafts a structured status note behind a human approval gate.

## What failed and changed

The first version used a conventional dashboard and a spreadsheet dependency with a known security advisory. The interface was redesigned into a three-stage operations workbench, and the dependency was replaced. PDF support deliberately rejects image-only documents when reliable table extraction is unavailable.

## How it was measured

The bundled dataset and malformed-input fixtures were evaluated against 24 scenarios documented in `EVALUATION.md`. The production TypeScript build passes, the dependency audit reports zero known vulnerabilities, and the bundled sample produces the expected eight signals across six records.

## Responsible use

Files are processed locally in the browser. PulseOps does not publish, send, or modify external systems. Generated notes remain drafts until a human approves them, and each decision is recorded in the audit trail.
