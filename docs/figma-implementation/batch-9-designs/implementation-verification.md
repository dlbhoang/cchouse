# Nine-design implementation verification

Date: 2026-11-26. This follows the pre-implementation [graph impact analysis](graph-impact-analysis.md). The current working tree already implements the nine states named in the existing Figma audit. This pass made no application source changes: desktop and mobile browser checks did not establish a design defect that justified altering shared controls or feature behavior.

| Figma node | Current implementation and browser result |
| --- | --- |
| `214:48004` property list | `/admin/property?TransType=1` renders the populated list, filters, actions, and responsive property cards. |
| `409:29551` advanced filter | `Lọc thêm` opens a usable filter; at 390px it is a full-width dialog with mode, numeric, lookup, reset, and apply controls. |
| `2420:136745` news list | `/admin/config/news` renders filters, categories, populated table, paging, and actions. Its visible child nodes were checked in Figma. |
| `3114:162988` news create | Create form presents image, title, summary, rich editor, source, preview, and submit controls. |
| `3111:148418` news edit | Existing record fetch settles and populates the same editor. Pending records also show existing Reject/Approve moderation actions beyond the Figma frame; these are functional controls, so they remain. |
| `4837:196672` address manager | `/admin/config/address-manager` renders hierarchy columns and current/legacy mode tabs. At 390px, columns remain usable without document overflow. |
| `4918:287152` address create | `Thêm mới` opens the address dialog; its location selection and action row fit the 390px viewport. |
| `4968:329858` agency manager | `/admin/config/agency-manager` renders search, category selector, status, and grouped agency cards. |
| `4984:334401` agency create | `Thêm cơ quan` opens a scrollable form with category, address mode, location fields, status, and disabled save until required fields are supplied. |

## Visual QA

Live Figma nodes and saved reference images in `docs/design-qa/figma/` were compared with the local QA app at desktop size. The nine page/form states use the expected layout, hierarchy, field language, and actions. At 390x844, property, news edit, address, and agency states had `document.documentElement.scrollWidth === innerWidth`; property and address dialogs filled the viewport, while the agency dialog stayed within it. No text or controls were found outside the viewport in those checks. The supplied Figma references are desktop frames, so mobile checks establish usability rather than pixel parity.

The local `ADMIN_UI_QA=1` fixtures populate the primary design states. Other requests fall through to an unavailable backend and produce repeated connection-error toasts, sometimes covering the top of screenshots. These are fixture/runtime limitations, not evidence for a theme change. The primary button's computed `rgb(6, 136, 240)` matches the reference blue. No production data mutation was performed.

## Verification and remaining scope

- `node --test tests/*.test.cjs tests/unit/*.test.cjs`: 42 passed, 0 failed.
- `npm run type-check`: passed.
- The existing dirty source files and unrelated untracked artifacts were preserved.
- No new build was run because application source did not change. Backend-backed save/upload, every empty/error state, and pixel-level comparison of all mobile states remain unverified. Recheck them against a working backend and dedicated mobile Figma frames when available.

The original graph's 72 dangling endpoints and 130 potentially collapsed relationships were treated as leads only. Route-to-component and component-to-service paths used here were confirmed against source imports and the rendered routes; graph reachability alone was not used to justify edits.

## Final verification pass (2026-11-26)

This section supersedes the earlier statement that the production build was not run. No application source was changed in this pass.

| Acceptance item | Status | Evidence and limit |
| --- | --- | --- |
| Local API target and write safety | **Verified PASS** | `.env` resolves the proxy target to `http://localhost:5224/api`; a connection check to port 5224 failed. The local browser used `ADMIN_UI_QA=1` on port 3005. In that mode, the proxy serves selected authenticated GET fixtures and rejects POST/PUT/PATCH/DELETE with 405 before forwarding. Tests cover this guard. No production endpoint was used. |
| Create/save, update, reload persistence | **Blocked by missing backend** | The configured local API is not listening. QA fixtures are read-only, so a successful write or persistent reload cannot be claimed. No write was attempted against an unknown remote target. |
| Image/video upload | **Blocked by missing backend** | News and property forms expose upload controls, but their target API is unavailable and QA mode blocks writes. Upload success was not simulated. |
| Form error handling | **Verified PASS for client validation** | Empty news create submission displayed required-field errors for type, image, title, summary, and content. Network error handling displayed connection-error toasts; the proxy logged `ECONNREFUSED` and 502 responses for unmatched requests. Server-side validation responses remain **Not verified**. |
| Loading states | **Not verified** | Transient loading UI was not captured reliably; no successful backend request was available to exercise the full transition. |
| Property empty state | **Verified PASS for content; visual deviation** | Searching `__empty__` used the local empty fixture and rendered zero rows, the reference illustration, and `Không có kết quả nào phù hợp`. At 1440x1024 the empty panel measured 1308x628 at `(104,310)`. The saved Figma reference places its panel at approximately `(108,380)` with 1300x628, leaving a roughly 70px vertical offset. This is a measured visual difference, not a functional failure. |
| News empty state | **Verified PASS for content** | Searching `__empty__` rendered `Không tìm thấy dữ liệu` and its illustration, with zero table rows. The desktop empty region measured 1340x684 at `(84,324)`. |
| Address and agency empty branches | **Verified PASS for behavior** | Selecting Hà Nội, which has no fixture wards, showed empty ward and street columns. Selecting the agency category `Văn phòng đất đai` showed a zero count and a create prompt. No dedicated matching empty-state Figma frame was supplied for these branches, so pixel parity is **Not verified**. |
| Mobile 390x844 | **Verified PASS for measured overflow** | Property populated/empty, news populated/empty/create, address hierarchy/create, and agency list/create had `document.documentElement.scrollWidth === innerWidth === 390`. News table body had `overflow-x: auto` with 342px viewport width and 1308px content width. Address columns had 366px viewport width and 1027px scroll width. News create dialog measured 366x820; address dialog 390x284; agency dialog about 362x719. Text wrapped within visible cards and form fields in observed screenshots. Dedicated mobile Figma frames were unavailable, so pixel parity is **Not verified**. |
| Mobile property filter under backend failure | **Verified FAIL in this QA environment** | Repeated connection-error toasts occupied the top of the 390px viewport. `elementFromPoint` at the filter button's center returned a toast, and clicks did not open the filter. The earlier pass opened the filter successfully before the toast stack covered it. This is an error-state interaction failure; recheck with a working backend before changing the shared toast system. |
| Browser console and proxy | **Verified with warnings** | Dev console reported Ant Design deprecated props, an `onSearch`/`showSearch` warning, React StrictMode `findDOMNode`, and circular-reference warnings. Proxy logs showed fixture GET 200 and unmatched requests 502 from local `ECONNREFUSED`. No successful backend API response was observed. |
| Automated checks | **Verified PASS** | `node --test tests/*.test.cjs tests/unit/*.test.cjs`: 42 passed, 0 failed. `npm run type-check`: passed. `npm run lint`: passed, 721 files checked. `./node_modules/.bin/next build`: passed, including 55 static pages and the nine relevant dynamic routes. The package `build` script starts with `npm i`; the installed dependency build was run directly to avoid changing dependency state. |

The browser screenshots were inspected during this pass against the saved Figma desktop images. No screenshot or API result was fabricated or labeled as a successful persistent operation. The remaining acceptance gate is a reachable, disposable local/test backend with upload storage, followed by real create/update/upload/reload checks. The property empty-state vertical difference and error-toast obstruction should be reviewed with that backend before any scoped UI fix.
