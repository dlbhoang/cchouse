import { useEffect, useId, useRef, useState } from "react";
import PhoneBtn from "@/components/ui/button/phone-btn";

export default function FeedDescription({ content, phone }: { content: string; phone?: string }) {
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    const element = body.current;
    if (!element || expanded) return;
    const measure = () => setTruncated(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [content, expanded]);
  if (!content.trim()) return null;
  return <section className="feed-description" aria-label="Mô tả chi tiết">
    <h3>Mô tả chi tiết</h3>
    <div ref={body} id={id} className="feed-description-content" data-expanded={expanded}>{content}</div>
    {phone?.trim() && <div className="feed-description-phone"><strong>SĐT liên hệ:</strong><PhoneBtn key={phone} phone={phone} revealLabel="Hiện SĐT" /></div>}
    {truncated && <button type="button" className="feed-description-toggle" aria-controls={id} aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
      {expanded ? "Thu gọn" : "Xem thêm"}<img src="/images/feed-detail/chevron-down.svg" alt="" />
    </button>}
  </section>;
}
