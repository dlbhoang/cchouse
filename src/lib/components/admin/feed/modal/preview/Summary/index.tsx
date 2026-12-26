import { useState } from "react";
import { Checkbox, Form, Input, message } from "antd";
import { Modal } from "@/lib/components/antd-lucide";
import type { IFeedResponse } from "@/services/api/feed/IFeed";
import type { IEnumList } from "@/lib/interfaces/base/ISelectListBase";
import reportSpamApi from "@/services/api/reportSpam/reportSpamApi";
import { shareFeed } from "../share-feed";

const reportTypes = ["Địa chỉ bất động sản", "Các thông tin về giá: diện tích, mô tả...", "Ảnh", "Trùng với tin rao khác", "Không liên lạc được", "Tin không có thật", "Bất động sản đã bán"]
  .map((label, index) => ({ label, value: index + 1 }));

export default function FeedSummary({
  data,
  enums,
  moderationReview = false,
}: {
  data: IFeedResponse;
  enums: IEnumList;
  moderationReview?: boolean;
}) {
  const [reportOpen, setReportOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [form] = Form.useForm<{ Types: number[]; Descriptions?: string }>();
  const property = data.Property;
  const address = [[property.ShowAddressNumber ? property.AddressNumber : "", property.StreetName].filter(Boolean).join(" "), property.WardName, property.DistrictName, property.ProvinceName].filter(Boolean).join(", ");
  const submitReport = async (values: { Types: number[]; Descriptions?: string }) => {
    setSending(true);
    try {
      await reportSpamApi.add({ FeedId: data.Id, Types: values.Types, Descriptions: values.Descriptions?.trim() });
      message.success("Đã gửi báo xấu, chờ xử lý");
      setReportOpen(false);
      form.resetFields();
    } catch {
      // The API client displays the error; keep the report fields for retry.
    } finally { setSending(false); }
  };
  return <section className="feed-summary" aria-label="Tổng quan tin đăng">
    <div className="feed-summary-title"><span>Mã: {data.Id || "—"}</span><h2>{data.Title}</h2></div>
    <div className="feed-summary-address-row">
      {address && <div className="feed-summary-address"><img src="/images/feed-detail/map-pin.svg" alt="" /><span>{address}</span></div>}
      {data.Id > 0 && !moderationReview && <div className="feed-summary-actions">
        <button type="button" onClick={() => shareFeed(data.Id)}><img src="/images/feed-detail/share.svg" alt="" />Chia sẻ</button>
        <button type="button" onClick={() => setReportOpen(true)}><img src="/images/feed-detail/report.svg" alt="" />Báo xấu</button>
        <span className="feed-summary-views"><img src="/images/feed-detail/eye.svg" alt="" />Lượt xem: <strong>{data.ViewCount} lượt</strong></span>
      </div>}
    </div>
    <dl className="feed-summary-metrics">
      <div className="feed-summary-price"><dt>{property.TransType === 2 ? "Giá thuê" : "Giá bán"}</dt><dd><strong>{property.HiddenPrice ? "Thoả thuận" : property.DisplayPrice}</strong>{!property.HiddenPrice && <><span>{property.PricePerSquareMeter}</span><small>Thương lượng</small></>}</dd></div>
      <div><dt>Diện tích</dt><dd>{property.Area > 0 ? <>{property.Area}m<sup>2</sup></> : "—"}</dd></div>
      <div><dt>Pháp lý</dt><dd>{enums.Law.find(item => item.Value === Number(property.Laws))?.Name || "—"}</dd></div>
      <div><dt>Loại BĐS</dt><dd>{property.PropTypeName || "—"}</dd></div>
    </dl>
    <Modal title="Báo xấu tin đăng" open={reportOpen} onCancel={() => { if (!sending) setReportOpen(false); }} onOk={() => form.submit()} confirmLoading={sending} okText="Gửi báo xấu" cancelText="Hủy" maskClosable={!sending} closable={!sending} cancelButtonProps={{ disabled: sending }}>
      <Form form={form} layout="vertical" onFinish={submitReport} disabled={sending}>
        <Form.Item name="Types" label="Nội dung báo xấu" rules={[{ required: true, type: "array", min: 1, message: "Chọn ít nhất một nội dung báo xấu" }]}><Checkbox.Group options={reportTypes} className="feed-report-types" /></Form.Item>
        <Form.Item name="Descriptions" label="Mô tả thêm" rules={[{ max: 2000 }]}><Input.TextArea rows={4} maxLength={2000} showCount /></Form.Item>
      </Form>
    </Modal>
  </section>;
}
