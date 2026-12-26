import { useId, useState } from "react";
import type { IPropFeedResponse } from "@/services/api/feed/IPropFeed";
import { calculateTransferCosts, displayCost } from "./calculate";

export default function TransferCosts({ property }: { property: IPropFeedResponse }) {
  const [expanded, setExpanded] = useState(true);
  const explanationId = useId();
  const costs = calculateTransferCosts(property);
  if (!costs) return null;
  const { price, incomeTax, registration, notary, total, band } = costs;
  const rows = [
    ["Thuế TNCN", "bên bán", incomeTax],
    ["Lệ phí trước bạ", "bên mua", registration],
    ["Phí công chứng", "thoả thuận", notary],
  ] as const;
  return <section className="feed-transfer-costs" aria-label="Ước tính chi phí sang tên">
    <header><h3>Ước tính chi phí sang tên</h3><p>Theo giá rao {displayCost(price)}</p></header>
    <dl>{rows.map(([label, party, amount]) => <div key={label}><dt>{label}<span> • {party}</span></dt><dd>{displayCost(amount)}</dd></div>)}
      <div className="feed-transfer-total"><dt>Tổng ước tính</dt><dd>{displayCost(total)}</dd></div>
    </dl>
    <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls={explanationId}>{expanded ? "Ẩn cách tính" : "Xem cách tính"}<img src="/images/feed-detail/cost-chevron.svg" alt="" /></button>
    {expanded && <div className="feed-transfer-explanation" id={explanationId}>
      <p><strong>Thuế TNCN:</strong> 2% x {displayCost(price)} = {displayCost(incomeTax)}</p>
      <p><strong>Lệ phí trước bạ:</strong> 0.5% x {displayCost(price)} = {displayCost(registration)}</p>
      <p><strong>Phí công chứng:</strong> {band.rate ? <>{displayCost(band.base)} + {Number((band.rate * 100).toFixed(2))}% phần giá trị {band.threshold > 0 ? `vượt ${displayCost(band.threshold)}` : "hợp đồng"} (tối đa 70 triệu)</> : "Mức thu cố định theo giá trị hợp đồng"} = {displayCost(notary)}</p>
      <p>Chưa gồm phí thẩm định hồ sơ, phí cấp giấy chứng nhận (tuỳ địa phương). Nếu giá ghi trên hợp đồng thấp hơn bảng giá đất nhà nước, thuế và lệ phí sẽ tính theo bảng giá. Số liệu chỉ để tham khảo.</p>
    </div>}
  </section>;
}
