import type { ReactNode } from "react";

/** Figma puts the red asterisk after the label; Ant Design puts it before. */
export const requiredMarkAfter = (label: ReactNode, { required }: { required: boolean }) => (
  <>
    {label}
    {required && <span className="ml-0.5 text-[#dc3e42]">*</span>}
  </>
);
