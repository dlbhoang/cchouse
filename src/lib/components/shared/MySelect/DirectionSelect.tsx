import { useAdminContext } from "@/lib/stored";
import { SelectType } from "@/lib/types/common";

import SelectBase from "./base/SelectBase";

export const PROPERTY_DIRECTION_OPTIONS = [
  { label: "Bắc", value: 4 },
  { label: "Đông Bắc", value: 5 },
  { label: "Đông", value: 1 },
  { label: "Đông Nam", value: 6 },
  { label: "Nam", value: 3 },
  { label: "Tây Nam", value: 8 },
  { label: "Tây", value: 2 },
  { label: "Tây Bắc", value: 7 },
];

const normalizeDirectionLabel = (label: unknown) =>
  typeof label === "string" ? label.trim().toLocaleLowerCase("vi") : "";

export const DirectionSelect = ({
  value,
  mode,
  onChange,
  options: providedOptions,
  ...props
}: SelectType) => {
  const { enumList } = useAdminContext();
  const enumOptions = enumList.Direction.map((e) => ({
    label: e.Name,
    value: e.Value,
  }));
  const availableOptions = (providedOptions ?? enumOptions).filter(
    (option) =>
      typeof option.label !== "string" ||
      normalizeDirectionLabel(option.label) !== "tất cả",
  );
  const optionsByLabel = new Map(
    availableOptions
      .filter((option) => normalizeDirectionLabel(option.label))
      .map((option) => [normalizeDirectionLabel(option.label), option]),
  );
  const knownLabels = new Set(
    PROPERTY_DIRECTION_OPTIONS.map(({ label }) => normalizeDirectionLabel(label)),
  );
  const directionOptions = [
    ...PROPERTY_DIRECTION_OPTIONS.map(
      (option) => optionsByLabel.get(normalizeDirectionLabel(option.label)) ?? option,
    ),
    ...availableOptions.filter((option) => {
      const label = normalizeDirectionLabel(option.label);
      return !label || !knownLabels.has(label);
    }),
  ];
  return (
    <SelectBase
      mode={mode}
      placeholder="Chọn hướng"
      allowClear
      options={directionOptions.length ? directionOptions : PROPERTY_DIRECTION_OPTIONS}
      onChange={onChange}
      value={value}
      {...props}
    />
  );
};
