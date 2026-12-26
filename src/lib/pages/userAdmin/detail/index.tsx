"use client";
import { Avatar, Col, QRCode, Radio, Row, Tabs, type TabsProps } from "antd";
import dayjs from "dayjs";
import { ArrowLeft, BadgeCheck, SquarePen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import QrSheet from "@/components/features/user-admin/qr-sheet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { CustomerTable } from "@/lib/components/admin/customer/table";
import FeedFilter from "@/lib/components/admin/feed/filter";
import FeedTable from "@/lib/components/admin/feed/table";
import { PropertyTable } from "@/lib/components/admin/property/table";
import PersonalDetail from "@/lib/components/admin/userAdmin/detail/personal";
import UserAdminEdit from "@/lib/components/admin/userAdmin/modal/userAdminEdit";
import ActivityTree from "@/lib/components/shared/ActivityTree";
import { baseFilter } from "@/lib/core/configs/appConst";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ETransType } from "@/lib/core/enum";
import { objToQueryString } from "@/lib/core/utils/app-func";
import type { ICustomerOpts, IFeedFilter, IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import type { IUserAdminResponse } from "@/services/api/userAdmin/IUserAdmin";
import customerApi from "@/services/api/customer/customerApi";
import feedApi from "@/services/api/feed/feedApi";
import propertyApi from "@/services/api/property/propertyApi";
import userAdminApi from "@/services/api/userAdmin/userAdminApi";
import "../../feed/feed-management.css";
import "./user-admin-profile.css";

const UserFeedTab = ({ userId }: { userId: number }) => {
  const [searchOptions, setSearchOptions] = useState<IFeedFilter>({
    ...baseFilter,
    Status: 1,
    ProvinceId: 1,
    TransType: ETransType.sell,
    UserAdminId: userId,
  });
  const { data, isLoading } = feedApi.useGet(objToQueryString(searchOptions));

  return (
    <div className="feed-management-page">
    <FeedFilter
      model={searchOptions}
      showTitle={false}
      hideUserSelect
      onSubmit={(values) =>
        setSearchOptions((current) => ({ ...current, ...values, UserAdminId: userId, pageIndex: 1 }))
      }
    />
    <FeedTable
      layout="management"
      loading={isLoading}
      total={data?.totalRow ?? 0}
      data={data?.data ?? []}
      searchOptions={searchOptions}
      onPageIndexChange={(pageIndex, pageSize) =>
        setSearchOptions((current) => ({ ...current, pageIndex, pageSize }))
      }
    />
    </div>
  );
};

const UserCustomerTab = ({ userId }: { userId: number }) => {
  const [searchOptions, setSearchOptions] = useState<ICustomerOpts>({
    ...baseFilter,
    TransType: ETransType.sell,
    UserAdminId: userId,
  });

  return (
    <Row>
      <Col span={24} className="employee-result-row">
        <Radio.Group
          onChange={(e) =>
            setSearchOptions((current) => ({ ...current, pageIndex: 1, TransType: e.target.value }))
          }
          value={searchOptions.TransType}
        >
          <Radio value={ETransType.sell}>Mua bán</Radio>
          <Radio value={ETransType.rent}>Cho thuê</Radio>
        </Radio.Group>
      </Col>
      <Col span={24}>
        <CustomerTable
          searchOptions={searchOptions}
          onPageIndexChange={(pageIndex, pageSize) =>
            setSearchOptions((current) => ({ ...current, pageIndex, pageSize }))
          }
        />
      </Col>
    </Row>
  );
};

const ResultSummary = ({ total }: { total: number }) => (
  <span className="employee-result-summary">
    Cập nhật ngày {dayjs().format("DD/MM/YYYY")}, kết quả <strong>{total}</strong> BĐS
  </span>
);

type Props = {
  id: string;
};

const UserAdminDetailPage = ({ id }: Props) => {
  const router = useRouter();
  const { data: session } = useSession();
  const [data, setData] = useState<IUserAdminResponse>();
  const [openModalEdit, setOpenModalEdit] = useState(false);
  const [options, setOptions] = useState<IPropAdminOpts>({
    ...baseFilter,
    TransType: ETransType.sell,
    UserAdminId: Number(id),
  });
  const [cartOpts, setCartOpts] = useState<IPropAdminOpts>({
    ...baseFilter,
    IsSaved: true,
    TransType: ETransType.sell,
    UserAdminId: Number(id),
  });

  // Số trên tab là tổng cả bán và thuê; chỉ cần totalRow nên lấy 1 dòng.
  const countOpts = { pageIndex: 1, pageSize: 1, UserAdminId: Number(id) };
  const sellCount = propertyApi.useGet({ ...countOpts, TransType: ETransType.sell }).data?.totalRow;
  const rentCount = propertyApi.useGet({ ...countOpts, TransType: ETransType.rent }).data?.totalRow;
  const propCount = sellCount == null || rentCount == null ? undefined : sellCount + rentCount;
  const customerCount = customerApi.useGet(countOpts).data?.totalRow;
  // API giỏ hàng luôn trả giỏ của người đăng nhập, nên chỉ hiện tab này trên hồ sơ của chính mình.
  const isOwnProfile = session?.user.Id === Number(id);
  const savedProps = userAdminApi.useGetSaveProps(Number(id)).data?.data;
  const cartCount = Array.isArray(savedProps) ? savedProps.length : undefined;
  const [propTotal, setPropTotal] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);

  const items: TabsProps["items"] = useMemo(() => {
    const handlePageIndexChange = (pageIndex: number, pageSize: number) => {
      setOptions({
        ...options,
        pageIndex,
        pageSize,
      });
    };

    return [
      {
        key: "1",
        label: "Thông tin cá nhân",
        children: data && <PersonalDetail data={data} />,
      },
      {
        key: "2",
        label: cartCount == null ? "Giỏ hàng" : `Giỏ hàng (${cartCount})`,
        children: (
          <Row>
            <Col span={24} className="employee-result-row">
              <Radio.Group
                onChange={(e) =>
                  setCartOpts({ ...cartOpts, TransType: e.target.value })
                }
                value={cartOpts.TransType}
              >
                <Radio value={ETransType.sell}>Mua bán</Radio>
                <Radio value={ETransType.rent}>Cho thuê</Radio>
              </Radio.Group>
              <ResultSummary total={cartTotal} />
            </Col>
            <Col span={24}>
              <PropertyTable
                isPropCart
                onTotalChange={setCartTotal}
                searchOptions={cartOpts}
                onPageIndexChange={() => {}}
              />
            </Col>
          </Row>
        ),
      },
      {
        key: "3",
        label: propCount == null ? "BĐS của bạn" : `BĐS của bạn (${propCount})`,
        children: (
          <Row>
            <Col span={24} className="employee-result-row">
              <Radio.Group
                onChange={(e) =>
                  setOptions({ ...options, TransType: e.target.value })
                }
                value={options.TransType}
              >
                <Radio value={ETransType.sell}>Mua bán</Radio>
                <Radio value={ETransType.rent}>Cho thuê</Radio>
              </Radio.Group>
              <ResultSummary total={propTotal} />
            </Col>
            <Col span={24}>
              <PropertyTable
                onTotalChange={setPropTotal}
                searchOptions={options}
                onPageIndexChange={handlePageIndexChange}
              />
            </Col>
          </Row>
        ),
      },
      {
        key: "4",
        label: customerCount == null ? "Khách hàng" : `Khách hàng (${customerCount})`,
        children: <UserCustomerTab userId={Number(id)} />,
      },
      {
        key: "5",
        label: "Hoạt động",
        children: data && <ActivityTree userId={data.Id ?? 0} />,
      },
      {
        key: "6",
        label: "Tin đăng",
        children: <UserFeedTab userId={Number(id)} />,
      },
    ].filter((item) => isOwnProfile || item.key !== "2");
  }, [options, cartOpts, data, id, propCount, cartCount, customerCount, propTotal, cartTotal, isOwnProfile]);

  useEffect(() => {
    const fetchData = async () => {
      const result = await userAdminApi.getById(Number(id));
      if (!result.data) {
        router.push("/404");
      }
      setData(result.data);
    };
    fetchData();
  }, [id, router]);

  const openEdit = () =>
    session?.user.Id === data?.Id && session?.user.RoleId === 3
      ? setOpenModalEdit(true)
      : router.push(`${AppRoutes.userAdmin.url}/edit/${id}`);

  // Trang chỉ dựng ở trình duyệt (ClientRootLayout ssr: false) nên luôn có window khi đã có data.
  const profileUrl = data ? `${window.location.origin}${AppRoutes.userAdmin.url}/${data.Id}` : "";

  return (
    data && (
      <main className="employee-detail-page">
        <header className="employee-detail-heading">
          <div className="employee-detail-breadcrumb">
            <button type="button" aria-label="Quay lại danh sách nhân sự" onClick={() => router.push(AppRoutes.userAdmin.url)}>
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <h1>Thông tin cá nhân</h1>
          </div>
          <div className="employee-detail-breadcrumb-trail">
            <span>Quản lý nhân sự</span>
            <span aria-hidden="true">/</span>
            <span>Thông tin cá nhân</span>
          </div>
        </header>

        <section className="employee-profile-banner" aria-label="Thông tin nhân viên">
          <QrSheet
            title="QR cá nhân"
            description="Chia sẻ QR cá nhân để mọi người có thể kết nối với bạn"
            value={profileUrl}
            trigger={
              <button type="button" className="employee-profile-qr" aria-label="Mở QR cá nhân">
                <QRCode size={76} bordered={false} value={profileUrl} />
              </button>
            }
          />
          <div className="employee-profile-main">
            <div className="employee-profile-avatar-wrap">
              <Avatar
                className="employee-profile-avatar"
                size={144}
                src={data.Avatar?.toString()}
                alt={data.Name}
              >
                {data.Name?.slice(0, 1)}
              </Avatar>
              <button type="button" className="employee-profile-avatar-edit" aria-label="Sửa ảnh đại diện" onClick={openEdit}>
                <SquarePen size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="employee-profile-summary">
              <div className="employee-profile-name-row">
                <h2>{data.Name}</h2>
                <span className="employee-profile-code">
                  <BadgeCheck size={18} aria-hidden="true" />
                  {data.Code}
                </span>
              </div>
              <span className={`employee-profile-status ${data.Status === 1 ? "is-active" : data.Status === 4 ? "is-error" : ""}`}>
                {data.StatusName}
              </span>
              <div className="employee-profile-meta">
                <span>
                  Mã nhân viên: <strong>{data.Code}</strong>
                </span>
                <span>
                  Chức vụ: <strong>{data.RoleName || "—"}</strong>
                </span>
                <span>
                  Quản lý bởi: <strong>{data.ManagerName || "—"}</strong>
                </span>
              </div>
            </div>
            <Button
              variant="outline"
              className="employee-profile-edit"
              onClick={openEdit}
            >
              Chỉnh sửa
            </Button>
          </div>
        </section>

        <Card className="employee-detail-tabs">
          <CardContent>
            <Tabs defaultActiveKey="1" items={items} />
          </CardContent>
        </Card>

        <UserAdminEdit
          isModalOpen={openModalEdit}
          handleCancel={() => setOpenModalEdit(false)}
          model={data}
        />
      </main>
    )
  );
};

export default UserAdminDetailPage;
