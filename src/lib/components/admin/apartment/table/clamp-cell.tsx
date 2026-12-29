import { type ReactNode, useEffect, useRef, useState } from "react";

/** Cắt 2 dòng để các hàng cao đều nhau; chỉ hiện "Xem thêm" khi chữ thật sự bị cắt. */
export const ClampCell = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children]);

  return (
    <>
      <div ref={ref} className={expanded ? undefined : "line-clamp-2"}>{children}</div>
      {(clamped || expanded) && (
        <button type="button" className="project-more" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}
    </>
  );
};
