# Nine-design graph impact analysis

Date: 2026-11-26. Source: current working tree, `docs/graphify-analysis/README.md`, the directed graph, and live Figma design context. This analysis was written before application changes in this batch. The nine references are the primary page/form nodes in `docs/design-qa/figma-audit.md`: property list and advanced filter; news list, create, and edit; address manager and create; agency manager and create. Empty states and address/agency variants are regression states of those nodes.

## Verified architecture

The Next.js App Router pages under `src/app/admin` render feature modules under `src/lib/pages`. The admin server layout calls `auth()` and redirects without a session; `src/middleware.ts` also matches `/admin/:path*`. The client root layout initializes the shared shell, Ant Design provider, sidebar, notifications, and admin state. Domain UI uses `src/lib/components/admin`, `src/components/features`, and two control families: `src/components/ui` (Radix/shadcn) and `src/lib/components/antd-lucide` plus Ant Design. API modules use `axiosClient` with `/api/proxy`; SWR drives lists and lookup refresh. These relationships were checked in route imports, layout source, feature imports, and API client source, not inferred from graph reachability alone.

## Confirmed hubs and impact radius

| Hub | Source confirmation | Graph incoming edges / source files that mention it | Change scope |
| --- | --- | ---: | --- |
| Admin state | `src/lib/stored/context/index.tsx`: Zustand state, roles, managers, location and enum lookups | 187 / 96 | All admin filters/forms using those values; avoid changing initialization for a visual task. |
| Routes | `src/lib/core/configs/appRoutes.ts` and `src/components/layouts/navigation/navigation-data.ts` | 113 / broad admin shell | Navigation labels, active states, route links, and page metadata. |
| Button | `src/components/ui/button.tsx`: CVA variants; separate Ant Design buttons are also used | 125 / 53 for shadcn import | Many pages and dialogs; local classes are safer for one Figma screen. |
| Select | `src/lib/components/shared/MySelect/base/SelectBase.tsx`: Ant Select wrapper with search, normalization, and multi-select behavior | 89 / 45 | Filters, address fields, role/user selectors; changing value normalization risks data behavior. |
| Table | `src/lib/components/shared/TableBase/index.tsx`: Ant Table, loading, pagination, row interaction | 45 / 24 | News, property, and other admin lists; preserve callbacks, loading and empty states. |
| Axios | `src/services/api/api_config.ts`: `/api/proxy`, response unwrap, notifications, auth failure handling | 54 / 54 | All domain requests and error handling; no visual change belongs here. |

The graph count is a relationship count, while the source count is a text-mention upper bound. Neither is a count of unique runtime consumers.

## Shared component dependency map

| Component family | Actual implementation | Batch consumers / relevant behavior | Standardization decision |
| --- | --- | --- | --- |
| Button | `src/components/ui/button.tsx`; Ant Design `Button`; `src/lib/components/antd-lucide.tsx` supplies iconized Ant controls | Agency uses shadcn Button; property, news, and address also use Ant buttons | Standardize common color, focus, and height through existing theme only where all four routes agree; preserve command-specific variants. |
| Select/dropdown | `SelectBase.tsx`, `AddressSelectCustom.tsx`, `src/components/ui/searchable-select.tsx`, Ant Select and Radix dropdown menu | Property filter, news filter, address/agency location fields | Preserve domain search and value semantics; standardize shared border, label, icon and focus presentation only. |
| Table | `TableBase/index.tsx`, property table, news listing table, address columns, agency list | Property and news use dense data tables; address/agency have distinct column or card compositions | Keep domain-specific row geometry and responsive behavior; avoid global table row changes. |
| Input/form | `src/components/ui/input.tsx`, `src/components/ui/form.tsx`, Ant `Input`/`Form`, `src/lib/components/shared/MyFormItem/FloatingField.tsx` | Search bars and add/edit dialogs | Standardize 40px field language where Figma agrees; retain Ant Form validation and React Hook Form contracts. |
| Date picker | `src/components/ui/form-field/date-picker.tsx`, Ant DatePicker wrapper in `antd-lucide.tsx`, news/property date filters | Search/filter dates and feature forms | Keep date formatting and form value conversion specialized. |
| Modal | `src/components/ui/dialog.tsx`, Ant modal wrapper in `antd-lucide.tsx`, address modal, agency form, news form modal | Advanced property filter, news create/edit, address create, agency create | Share title/action styling where identical; keep width, content, and validation local. |
| Theme | `src/lib/styles/globals.css`, `admin-design.css`, `src/lib/components/AntProvider.tsx`, feature CSS/modules | All nine designs | Existing theme is the common source; selector cascade needs browser verification because Graphify records stylesheet files, not declarations. |

## Figma to source mapping

| Figma node and design elements | Existing implementation | Shared dependencies | Impacted pages/states |
| --- | --- | --- | --- |
| `214:48004` property list: shell, filter, actions, data table | `src/app/admin/property/page.tsx` -> `src/lib/pages/property/index.tsx` -> `src/lib/components/admin/property/filter` and `table` | `AppRoutes`, shell, property API, TableBase, Ant controls, admin state | `/admin/property` populated, empty, sell/rent, mobile. |
| `409:29551` advanced property filter: sheet, mode tabs, numeric choices, address/date fields | `src/lib/components/admin/property/filter/DesktopView.tsx`, `MobileView.tsx`, filter components | Ant Select/DatePicker, address lookups, query serialization | Property filter open/close, apply/reset, mobile sheet. |
| `2420:136745` news list: heading, five filters, tabs, table, actions | `src/app/admin/config/news/page.tsx` -> `src/lib/pages/config/news/index.tsx` -> `src/lib/components/admin/news/listing/index.tsx`, filter, columns | TableBase, pagination, news APIs, Ant controls, AppRoutes | `/admin/config/news` populated/empty, tabs, search, mobile scroll. The large node was inspected through visible child nodes `2420:136748`, `136752`, `136773`, `136784`. |
| `3114:162988` news create: image, title, metadata, rich editor, actions | `src/app/admin/config/news/add/page.tsx` and news form/modal in `src/lib/components/admin/news/form/index.tsx` | Ant input/modal, TinyEditor, file services, news API, validation | Create route and create modal; upload, required fields, mobile form. |
| `3111:148418` news edit: populated image/fields, editor, actions | `src/app/admin/config/news/edit/[id]/page.tsx` -> `src/lib/pages/config/news/edit/index.tsx` -> shared news form | Same as create, plus existing record fetch | Edit route and edit modal; retained content, save, cancel. |
| `4837:196672` address manager: title, mode switch, hierarchy columns | `src/app/admin/config/address-manager/page.tsx` -> `src/lib/pages/config/address/address-manager/index.tsx` | Ant buttons/inputs, address services, admin shell, address CSS | Current/legacy modes, column search, mobile horizontal scrolling. |
| `4918:287152` address create: 768px modal, selectors, action row | `src/lib/pages/config/address/address-manager/address-modal.tsx` | Ant modal/form, AddressSelectCustom, province/district/ward/street APIs | Create and edit address modes, validation, lookup loading. |
| `4968:329858` agency manager: search, heading, grouped list/cards | `src/app/admin/config/agency-manager/page.tsx` -> `src/lib/pages/config/agency-manager/index.tsx` | shadcn Button/Input, SearchableSelect, AddressSelectCustom, location APIs | Agency list, category/status filters, empty state, mobile. |
| `4984:334401` agency create: 768px modal, agency type, address mode, selectors | Agency form/modal within `src/lib/pages/config/agency-manager/index.tsx` | Ant modal/form, shadcn inputs/buttons, address lookups | New/old address modes, create validation, modal scroll/mobile. |

## Inconsistencies and exact implementation targets

The nine designs show one visual language (Inter, 40px fields, restrained borders, blue primary), while implementation mixes Ant Design defaults, shadcn defaults, custom floating labels, and feature CSS. Button sizing and modal title/action treatment are not governed by one shared component. News and property table density differs by design, so those differences should remain specialized. The Figma property filter has its own compact numeric pills and mode tabs; it should not be generalized into every Select. The address and agency create dialogs share a 768px reference width but different lookup/validation flows.

Likely edit targets, only after screenshot comparison: `src/lib/styles/admin-design.css`; property filter/table files; `src/lib/components/admin/news/filter/index.tsx`, `listing/index.tsx`, `form/index.tsx` and its CSS module; `src/lib/pages/config/address/address-manager/index.tsx` and `address-modal.tsx`; `src/lib/pages/config/agency-manager/index.tsx`. Shared controls (`button.tsx`, `SelectBase.tsx`, `TableBase/index.tsx`, `input.tsx`, `date-picker.tsx`, `form.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `antd-lucide.tsx`) are verification targets, not automatic edit targets. Preserve existing dirty work in all of these files.

## Regression risks and test scope

Global control edits could alter other admin screens; date/value changes could change API query or payloads; modal rewrites could lose validation, focus, or submit behavior. Existing property and leave-request work is dirty and must remain intact. Check the four route families at desktop 1440x1024 (address and agency references include 78px browser chrome, so compare against a 1440x946 app area) and mobile 390x844. Capture each of the nine visible states, side-by-side and overlay comparisons where a matching reference exists. Exercise filters, tabs, modal open/close, required-field errors, keyboard focus, loading/empty/populated states, responsive overflow, and console errors. Run targeted tests for news validation, address selection, property filters/table, and existing admin UI; then type-check and build when code changes warrant them. Do not mutate real backend data during visual QA.

## Implementation order

1. Establish fresh browser screenshots and geometry for the four base routes and five secondary states, using the live Figma renders and saved audit images.
2. Fix shell/theme differences that are verified across all nine screens; avoid shared behavior changes.
3. Fix property list and advanced filter locally; verify populated/empty and sell/rent states.
4. Fix news list then create/edit, preserving API, upload, and editor behavior.
5. Fix address manager/create and agency manager/create; verify both address modes and mobile dialogs.
6. Repeat screenshot comparison, targeted interactions, tests, type-check, and build; document remaining differences and evidence.

## Graph integrity limits

This graph contains 2,771 nodes, 11,279 edges and 123 communities, with 72 dangling endpoints, 8 self loops, 130 potentially collapsed same-endpoint relationships, and 1,357 external-reference edges. I verified important links by reading route imports, component imports, `useAdminContext`, `AppRoutes`, `TableBase`, `SelectBase`, and Axios source. The graph does not model CSS cascade, dynamic imports, runtime authorization decisions, or all re-export-only files. Impact counts are triage signals; actual behavior and screenshot evidence decide implementation scope.
