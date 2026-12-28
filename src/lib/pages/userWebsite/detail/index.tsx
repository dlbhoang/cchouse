"use client";
import { Avatar, Button, Card, QRCode, Spin, Tabs, Typography } from "antd";
import { Camera } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import FeedFilter from "@/lib/components/admin/feed/filter";
import FeedTable from "@/lib/components/admin/feed/table";
import FeedStatusTabs from "@/lib/components/admin/feed/statusTabs";
import UseWebsiteDetail from "@/lib/components/admin/userWebsite/detail";
import UserWebsiteEditModal from "@/lib/components/admin/userWebsite/edit-modal";
import { baseFilter } from "@/lib/core/configs/appConst";
import type { ICountItem } from "@/lib/interfaces/base/ICountStatus";
import type { IFeedFilter } from "@/lib/interfaces/filter/ISearchOptions";
import feedApi from "@/services/api/feed/feedApi";
import type { IUserWebsiteResponse } from "@/services/api/userWebsite/model";
import userWebsiteApi from "@/services/api/userWebsite/userWebsiteApi";
import "../../feed/feed-management.css";
import "./user-website-detail.css";

type Props = {
  id: string;
};

const UserWebsiteDetailPage = ({ id }: Props) => {
  const [status, setStatus] = useState<ICountItem[]>([]);
  const [data, setData] = useState<IUserWebsiteResponse>();
  const [activeTab, setActiveTab] = useState("info");
  const [editing, setEditing] = useState(false);
  const { data: cart, error: cartError, isLoading: cartLoading } = userWebsiteApi.useGetSaveFeeds(Number(id));
  const [feedOptions, setFeedOptions] = useState<IFeedFilter>({
    ...baseFilter,
    Status: 1,
    UserId: Number(id),
  } as IFeedFilter);
  const requestOptions = { ...feedOptions, UserId: Number(id) };
  const { data: feedData, isLoading: feedLoading } = feedApi.useGet(
    new URLSearchParams(
      Object.entries(requestOptions).reduce<Record<string, string>>((result, [key, value]) => {
        if (value !== undefined && value !== null && value !== "") result[key] = String(value);
        return result;
      }, {})
    ).toString()
  );

  const fetchData = useCallback(async () => {
    if (id) {
      const [feedResult, userResult] = await Promise.all([
        feedApi.countStatusWebsite({
          ...baseFilter,
          UserId: Number(id),
        }),
        userWebsiteApi.getById(Number(id)),
      ]);
      setStatus(feedResult.data);
      setData(userResult.data);
    }
  }, [id]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  return (
    <main className="user-website-detail-page">
      <header className="user-website-detail-header">
        <button type="button" onClick={() => window.history.back()} aria-label="Quay lại">
          <img src="/images/feed-detail/arrow-left.svg" alt="" />
        </button>
        <div>
          <h1>Thông tin thành viên</h1>
          <p>Đăng ký thành viên / Thông tin thành viên</p>
        </div>
      </header>

      {data ? (
        <>
          <Card className="user-website-profile-card" variant="borderless">
            <div className="user-website-profile-banner">
              {/* Figma không nói QR chứa gì: dùng liên kết tới chính hồ sơ này. */}
              <QRCode
                className="user-website-profile-qr"
                size={72}
                bordered={false}
                value={typeof window === "undefined" ? String(id) : window.location.href}
              />
            </div>
            <div className="user-website-profile-content">
            <div className="user-website-avatar-wrap">
              <Avatar size={104} src={data.Avatar || undefined}>
                {data.FullName?.slice(0, 1)}
              </Avatar>
              <span className="user-website-avatar-camera" aria-hidden="true">
                <Camera size={18} />
              </span>
            </div>
              <div className="user-website-profile-name">
                <Typography.Title level={2}>{data.FullName}</Typography.Title>
                {data.TypeName && <span className="user-website-profile-role">{data.TypeName}</span>}
                <p><span className={data.IsActive ? "is-active" : ""}>{data.IsActive ? "Hoạt động" : data.StatusName}</span></p>
                {data.CreatedDate && <p>Ngày đăng ký: <strong>{new Date(data.CreatedDate).toLocaleDateString("vi-VN")}</strong></p>}
              </div>
              <Button className="user-website-profile-edit" onClick={() => setEditing(true)}>
                Chỉnh sửa
              </Button>
            </div>
          </Card>

          <Tabs
            className="user-website-detail-tabs"
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              { key: "info", label: "Thông tin cá nhân" },
              {
                key: "cart",
                label: cart ? `Giỏ hàng (${cart.data.length})` : "Giỏ hàng",
              },
              { key: "feed", label: "Tin đăng" },
            ]}
          />

          {activeTab === "info" && <UseWebsiteDetail data={data} />}
          {activeTab === "cart" && (
            <Card variant="borderless" className={cart?.data.length ? "user-website-feed-card" : "user-website-empty-card"}>
              {cartError ? "Không tải được giỏ hàng. Vui lòng tải lại trang." : cart && !cart.data.length ? "Giỏ hàng chưa có tin đăng nào." : (
                // API giới hạn 20 tin mỗi giỏ nên không phân trang.
                <FeedTable
                  loading={cartLoading}
                  total={cart?.data.length ?? 0}
                  searchOptions={{ ...baseFilter, pageIndex: 1, pageSize: 20 } as IFeedFilter}
                  layout="member"
                  data={cart?.data ?? []}
                />
              )}
            </Card>
          )}
          {editing && <UserWebsiteEditModal data={data} onClose={() => setEditing(false)} onSaved={() => void fetchData()} />}
          {activeTab === "feed" && (
            <Card variant="borderless" className="user-website-feed-card">
              <FeedFilter
                model={requestOptions}
                showTitle={false}
                showStatusTabs={false}
                statusCounts={status}
                onSubmit={(values) => {
                  setFeedOptions((current) => ({
                    ...current,
                    ...values,
                    Status: Number(current.Status ?? 1),
                    pageIndex: 1,
                  }));
                }}
              />
              <FeedStatusTabs
                hidePricing
                activeKey={String(requestOptions.Status ?? 1)}
                counts={status}
                onChange={(key) => {
                  setFeedOptions((current) => ({
                    ...current,
                    Status: Number(key),
                    pageIndex: 1,
                  }));
                }}
              />
              <FeedTable
                loading={feedLoading}
                total={feedData?.totalRow ?? 0}
                searchOptions={requestOptions}
                layout="member"
                data={feedData?.data ?? []}
                onPageIndexChange={(pageIndex, pageSize) => {
                  setFeedOptions((current) => ({
                    ...current,
                    pageIndex,
                    pageSize,
                  }));
                }}
              />
            </Card>
          )}
        </>
      ) : (
        <Spin />
      )}
    </main>
  );
};

export default UserWebsiteDetailPage;
