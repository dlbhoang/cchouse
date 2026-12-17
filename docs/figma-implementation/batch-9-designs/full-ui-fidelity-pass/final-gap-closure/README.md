# Final property-entry gap closure

Date: 2026-11-26. Status: **PARTIAL**.

## Saved visual evidence (final pass)

Nine real QA browser captures are indexed in [evidence/README.md](evidence/README.md). Each file was checked on disk and identified as a PNG at its recorded dimensions. The desktop form, sale/rent states, map open/closed states, full mobile forms, and settled mobile map dialogs are saved. There is no separate entry-mode-selected capture: the Figma create page has no entry-mode control, and the create page correctly omits it. The modal quick-mode path was not browser-tested in this pass.

Against the saved Figma form render `459:27174`, the create header and 20px square transaction controls now align in structure. Exact pixel parity is **PARTIAL**: the conditional alley fields, some labels/placeholders and notes/media treatment, and the required phone field still differ. Against map node `2458:138134`, the dialog title and 1152px desktop shell align, but the QA screenshot contains the honest no-coordinate Goong state while Figma shows a selected location. These are different data states, so no selected-map visual PASS is claimed.

Map browser checks: open, close, and reopen worked; the no-coordinate heading and map iframe rendered; iframe map controls appeared after loading; the coordinate summary remained absent without a selection. At 390x844 the dialog was `(8, 111, 374, 621)`; at 375x812 it was `(8, 104, 359, 604)` after settling. Neither mobile viewport had horizontal document overflow. A focused unit test now rejects missing, nonnumeric, and out-of-range coordinates before the summary can render. Real place selection, clearing a populated selection, and persistence are **BLOCKED** by the unavailable local geocode/backend service.

Regression: sale/rent interaction and dependent labels were rechecked; the mobile property filter opened with one visible connection toast and 0px overflow; a `__empty__` property search showed the actual empty state. The earlier measured desktop empty-panel geometry and area/customer grids were not remeasured in this pass; saved form evidence shows their current layout. Browser console showed an existing logo aspect-ratio warning; no new map runtime error was observed.

Final checks after the coordinate guard: **43/43 tests**, typecheck, lint (723 files), production build (55 static pages), `git diff --check`, and `graphify update .` passed. Graphify now has 4,240 nodes, 13,721 edges, and 199 communities. The QA server was restored at `http://localhost:3005`. Backend `localhost:5224` refused its single connection check. Create/update persistence, real uploads, duplicate responses, status transitions, and backend error states remain **BLOCKED**.

## References and before evidence

- Form Figma: `../continuation-final-pass/figma-property-form.png` (`459:27174`).
- Form before: `../continuation-final-pass/form-desktop-after.png`, `form-mobile-390-after.png`, `form-mobile-375-after.png`.
- Map Figma: `../continuation-final-pass/figma-map.png` (`2458:138134`).
- Map before: `../continuation-final-pass/map-desktop.png`, `map-mobile.png`.

The initial gap-closure pass inspected screenshots without saving them. The final pass saved actual browser captures in `evidence/`; see the index for state-specific comparison limits.

## Changes and interaction evidence

| Area | Source | Browser observation | Status |
| --- | --- | --- | --- |
| Entry mode | `src/lib/components/admin/property/form/propAddEdit/index.tsx` | No selector in create page at 1440, 390, or 375px. Modal quick-mode path remains in source but was not retested. | PARTIAL |
| Transaction radio | `src/lib/components/admin/property/form/propAddEdit/property-editor.css` | Sale and rent clicks toggled checked state and changed sale/rent labels. DOM measured 20x20px and 6px radius; sale selected and rent selected were both inspected. | PASS |
| Map selected state | `src/lib/components/shared/EmblededGoong/index.tsx`, `map.css`; property editor passes close callback | No-coordinate dialog opened and closed. At 390x844 it measured x=8, width=374px; horizontal page overflow was 0px. Selected-coordinate view could not be reached without geocode data. | PARTIAL |
| Other form details | No new changes | Existing screenshot differences in conditional alley fields, placeholder/media treatment, and required phone remain. | PARTIAL |

At 375x812, the form still had both transaction controls, no entry-mode control, and 0px document overflow. Mobile Figma frames are unavailable, so these are responsive checks only. The map's Goong iframe owns its map controls; selected pin movement, geocoding, and persistence were not verified. The local backend `localhost:5224` refused connection. QA writes remain protected.

## Automated verification

- Node tests: 43 passed, 0 failed after the final pass.
- `npm run type-check`: passed.
- `npm run lint`: passed, 723 files checked after the final pass.
- `./node_modules/.bin/next build`: passed, 55 static pages generated.
- `git diff --check`: passed.
- `graphify update .`: passed, 4,240 nodes, 13,721 edges, 199 communities after the final pass.

Remaining acceptance work: verify selected map with disposable geocode data; compare populated dropdown and overlay states; validate save/upload/error/persistence against a safe local backend. No production API was used.
