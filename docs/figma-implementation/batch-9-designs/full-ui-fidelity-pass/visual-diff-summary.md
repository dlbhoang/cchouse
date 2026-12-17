# Visual difference summary

## Saved evidence comparison

The final pass saved full-page desktop and mobile property-entry images plus viewport map open/closed images in `final-gap-closure/evidence/`. The desktop form reference is `continuation-final-pass/figma-property-form.png` (`459:27174`). The new capture confirms the create-page entry-mode control is absent and the sale/rent controls have the Figma square form and spacing. Visible form differences remain in conditional alley fields, placeholders/notes/media details, and the required phone field. The radio selected color is an application interaction state; the reference frame does not prove exact selected-state color parity.

The map reference is `continuation-final-pass/figma-map.png` (`2458:138134`). Its selected-location map and coordinate card cannot be judged against the saved no-coordinate QA captures. The dialog title and desktop width match; the Goong iframe, search placement, provider controls, empty overlay, and footer remain visibly different from the selected-place reference. The settled 390px and 375px dialogs fit without horizontal overflow. No mobile Figma reference exists, so mobile screenshots establish responsive behavior, not pixel parity. The per-file comparison outcome is in `final-gap-closure/evidence/README.md`.

## Final gap closure

The Figma create frame `459:27174` has no entry-mode selector and shows 20px square transaction choices. The live QA create view now follows those visible properties. The browser measured the two radio shells at 20x20px with 6px corners; clicking sale and rent changed the selected state and the displayed sale/rent labels. At 390x844 and 375x812, document horizontal overflow was 0px. The create form still differs in conditional alley-field visibility, some placeholder and notes/media details, and its required phone field. These remain **PARTIAL** rather than inferred matches.

The selected-location Figma map `2458:138134` includes an in-map search box and bottom coordinate summary. The code now renders that summary only when an actual place ID and coordinates exist. The QA browser exposed only the no-coordinate Goong state. At 390x844 the open dialog measured 374px wide and the close interaction worked; selected-map visual parity and coordinate persistence are **BLOCKED** by unavailable geocoding/backend data. The previously saved Figma and pre-change images are linked in `final-gap-closure/README.md`; this pass inspected new browser captures live but did not persist them as files.

## Final-pass continuation

Compared `continuation-final-pass/figma-property-form.png` with the latest `form-desktop-after.png`, `form-mobile-390-after.png`, and `form-mobile-375-after.png`: the status label, section 5 inline labels and row proportions, taller notes area, and centered media controls are closer to node `459:27174`. The upload button labels are create-specific; shared defaults remain unchanged. The exclusivity dialog now follows node `4897:255246` in its compact 412px desktop shell, icon-free header, footer divider, and blue confirm action. Browser evidence is `exclusivity-desktop.png` and `exclusivity-mobile.png`; cancellation was verified. Dropdown evidence includes the mobile property-type empty state and the desktop position options/selection. At 390x844 and 375x812, document overflow was 0px.

**Remaining visual differences:** the existing entry-mode control and transaction radios, selected-location map body, some form placeholders and conditional fields, some notes/media details, and required phone field still differ from the Figma desktop frame. The map's external iframe currently renders a no-coordinate state; its selected pin and overlay controls cannot be compared against Figma without local geocode data. QA enum lists are incomplete, so dropdown option, hover, search, and disabled states are not fully verified. There are no mobile Figma frames in this batch. The batch is **PARTIAL**, not pixel complete.

## Property-entry continuation

The saved 1440px Figma frame and live create-page screenshots were compared again. Section 1 and the area/customer grid are closer: total area leads each area row, structure ends the first row, and customer name spans two columns. At 390x844, the fixed-height notice and squeezed customer heading were confirmed defects and corrected; measured horizontal document overflow is 0px. The map dialog now has Figma's 1152px desktop width and title, while its mobile shell measures 374x839 inside a 390x844 viewport.

Current actual screenshots are in `comparison/node-459-27174/` for 1440x900, 1366x768, 390x844, and 375x812. They show remaining differences clearly: QA status displays a raw `1`, the entry-mode control remains, the position alley row depends on selections, and feature, notes, and media sections differ from Figma. The Goong iframe has no selected coordinate in QA, so node `2458:138134` cannot be marked visually matched. Other overlay and dropdown states still lack live backend data or complete interaction comparisons. No pixel-diff score or mobile Figma parity is claimed.

## Corrected and measured

- Property empty panel at 1440x1024 moved from `(104,310,1308,628)` to `(108,380,1300,628)`, matching the saved Figma reference. The cause was a later desktop CSS rule shrinking the filter and header spacing.
- At 390x844, identical proxy connection errors now occupy one toast. The property filter button remains the pointer hit target and its dialog opens and closes.

## Open differences

- The live property add form differs materially from Figma `459:27174` and `1962:63677`: mode control, field labels/order, grouping, and upload presentation. The existing `evidence/actual-property-add-phase2-1440.jpg` is older evidence; fresh browser inspection confirmed the current form still has these differences, but no new full-page app screenshot was saved in this pass.
- Figma `1962:63025`, `2458:138134`, `3472:151436`, `4897:255246`, and `2003:98589` are overlay or error states. Their exact app counterparts were not visually verified. `461:26624` is a 10820px-wide component inventory; each relevant child must be inspected at readable scale. `3450:53261` contains only a scrim.
- Figma supplied desktop frames for this batch. Mobile pixel parity cannot be claimed without corresponding mobile design frames. Only the property-list filter interaction and overflow were rechecked at 390x844.

`comparison/node-*/figma.png` contains the nine original design renders. `comparison/property-empty-desktop-after.png` and `comparison/property-mobile-toast-after.png` are actual QA browser screenshots. No fake API, upload, persistence, or screenshot result is represented as a pass.
