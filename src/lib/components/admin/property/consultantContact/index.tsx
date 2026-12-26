import { Avatar, Button, Modal, QRCode } from "antd";
import { useEffect, useState } from "react";
import PhoneBtn from "@/components/ui/button/phone-btn";
import { IFeedResponse } from "@/services/api/feed/IFeed";
import feedApi from "@/services/api/feed/feedApi";
import useSWR from "swr";
import "./styles.css";

const icon = (name: string) => <img alt="" src={`/images/feed-detail/contact/${name}.svg`} />;

const ConsultantContact = ({ data }: { data: IFeedResponse }) => {
  const [detailUrl, setDetailUrl] = useState("");
  const [viewingOpen, setViewingOpen] = useState(false);
  const author = data.Author;
  const phone = author?.Phone?.trim();
  const { data: authorCount } = useSWR(
    author && author.Id > 0 ? ["feed-author-count", author.IsAdmin, author.Id] : null,
    async ([, isAdmin, id]: [string, boolean, number]) => {
      const response = isAdmin
        ? await feedApi.countStatus({ UserAdminId: id, pageIndex: 1, pageSize: 1 })
        : await feedApi.countStatusWebsite({ UserId: id, pageIndex: 1, pageSize: 1 });
      return response.data.reduce((total, status) => total + status.Count, 0);
    },
  );
  useEffect(() => {
    setDetailUrl(data.Id > 0 ? `${window.location.origin}/admin/feed/${data.Id}/detail` : "");
  }, [data.Id]);
  return (
    <section className="feed-contact" aria-label="Thông tin liên hệ">
      <h3>Thông tin liên hệ</h3>
      <div className="feed-contact-author">
        <Avatar src={author?.Avatar} size={100}>{author?.FullName?.slice(0, 1)}</Avatar>
        <div className="feed-contact-identity">
          <h4>{author?.FullName || "Chưa có thông tin người đăng"}</h4>
          {(author?.RoleName || author?.TypeName) && <span className="feed-contact-role">{author.RoleName || author.TypeName}</span>}
        </div>
      </div>
      {author?.HasPracticeCertificate && <div className="feed-contact-certificate" title="Hồ sơ người đăng đã có mã chứng chỉ môi giới">{icon("certificate")}<span>Chứng chỉ môi giới</span></div>}
      {authorCount !== undefined && <div className="feed-contact-count" title="Số tin của người đăng trong phạm vi bạn được phép xem">{icon("list")}<span>{authorCount} tin đăng</span></div>}
      <div className="feed-contact-actions">
        <div className="feed-contact-action-row">
          <Button icon={icon("message")} href={phone ? `https://zalo.me/${phone}` : undefined} target="_blank" rel="noopener noreferrer" disabled={!phone}>Nhắn tin</Button>
          <Button icon={icon("calendar")} onClick={() => setViewingOpen(true)} disabled={!phone}>Xem nhà</Button>
        </div>
        {phone ? <div className="feed-contact-phone">{icon("phone")}<PhoneBtn key={phone} phone={phone} revealLabel="- Hiện số" /></div> : <p>Chưa có số điện thoại liên hệ</p>}
        {detailUrl && <div className="feed-contact-qr"><span>Mã QR bất động sản</span><QRCode size={90} value={detailUrl} /></div>}
      </div>
      <Modal title="Liên hệ hẹn xem nhà" open={viewingOpen} onCancel={() => setViewingOpen(false)} footer={null}>
        <p>Liên hệ {author?.FullName || "người đăng"} để thống nhất thời gian xem bất động sản.</p>
        <p>{data.Title}</p>
        {phone && <Button type="primary" href={`tel:${phone}`}>Gọi {phone}</Button>}
      </Modal>
    </section>
  );
};
export default ConsultantContact;
