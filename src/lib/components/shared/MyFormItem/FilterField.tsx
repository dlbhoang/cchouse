import { type ReactNode } from "react";

/** Ô lọc có nhãn nổi trên viền, theo bản vẽ. */
export const FilterField = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <div className="relative min-w-0 [&_.ant-btn]:h-10 [&_.ant-input]:h-10 [&_.ant-select:not(.ant-select-multiple)]:!h-10 [&_.ant-select-multiple]:!min-h-10 [&_.ant-select-multiple_.ant-select-selector]:!min-h-10 [&_.ant-select]:w-full">
    <span className="pointer-events-none absolute -top-2 left-3 z-10 bg-white px-1 text-xs leading-4 text-neutral-500">
      {label}
    </span>
    {children}
  </div>
);
