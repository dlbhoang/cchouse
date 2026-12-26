import type { SelectType } from "@/lib/types/common";

type PropertyEditorSelectProps = Pick<
  SelectType,
  "classNames" | "listHeight" | "popupMatchSelectWidth"
>;

export const PROPERTY_EDITOR_SELECT_PROPS = {
  classNames: {
    popup: {
      root: "property-editor-select-dropdown",
    },
  },
  listHeight: 220,
} satisfies PropertyEditorSelectProps;

export const PROPERTY_EDITOR_SPACIOUS_SELECT_PROPS = {
  classNames: {
    popup: {
      root: "property-editor-select-dropdown property-editor-select-dropdown--spacious",
    },
  },
  listHeight: 320,
  popupMatchSelectWidth: false,
} satisfies PropertyEditorSelectProps;

export const PROPERTY_EDITOR_PROP_TYPE_SELECT_PROPS = {
  classNames: {
    popup: {
      root: "property-editor-select-dropdown property-editor-select-dropdown--type",
    },
  },
  listHeight: 320,
  popupMatchSelectWidth: false,
} satisfies Pick<
  SelectType,
  "classNames" | "listHeight" | "popupMatchSelectWidth"
>;
