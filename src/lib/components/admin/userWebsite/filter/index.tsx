import { Card, Form, Input, Segmented, Tabs } from "antd";
import { LayoutGrid, List } from "lucide-react";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { DateFilter } from "@/lib/components/shared/MyFormItem/DateFilter";
import { SearchInput } from "@/lib/components/shared/MyFormItem/SearchInput";
import { UserWebsiteStatusSelect } from "@/lib/components/shared/MySelect/userWebsite/status-select";
import { UserWebsiteTypeSelect } from "@/lib/components/shared/MySelect/userWebsite/type-select";
import SelectBase from "@/lib/components/shared/MySelect/base/SelectBase";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { baseFilter } from "@/lib/core/configs/appConst";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import { globalHandleFailed } from "@/lib/core/utils/ant-func";
import { objToQueryString } from "@/lib/core/utils/app-func";
import { useAdminContext } from "@/lib/stored";
import type { IUserWebsiteOpts } from "@/services/api/userWebsite/model";
import userWebsiteApi from "@/services/api/userWebsite/userWebsiteApi";

type Props = {
  model?: IUserWebsiteOpts;
  onSubmit: (values: IUserWebsiteOpts) => void;
};

// Số trên tab theo bộ lọc hiện tại; chỉ cần totalRow nên lấy 1 dòng.
const TypeTab = ({ name, opts }: { name: string; opts: IUserWebsiteOpts }) => {
  const total = userWebsiteApi.useGet({ ...opts, pageIndex: 1, pageSize: 1, view: undefined }).data?.totalRow;
  return <>{total == null ? name : `${name} (${total})`}</>;
};

const UserWebsiteFilter = ({ model, onSubmit }: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  const {
    enumList: { UserWebsiteType },
  } = useAdminContext();
  const [form] = Form.useForm<IUserWebsiteOpts>();

  useEffect(() => {
    form.setFieldsValue({ ...model });
  }, [form, model]);

  const handleRefresh = () => {
    form.resetFields();
    onSubmit({ ...baseFilter });
  };

  const activeType = model?.Type ? String(model.Type) : "all";
  const typeTabs = [
    { key: "all", label: <TypeTab name="Tất cả" opts={{ ...model, Type: undefined } as IUserWebsiteOpts} /> },
    ...UserWebsiteType.map((item) => ({
      key: String(item.Value),
      label: (
        <TypeTab
          name={item.Name === "Nhân viên công ty" ? "Công ty" : item.Name ?? ""}
          opts={{ ...model, Type: Number(item.Value) } as IUserWebsiteOpts}
        />
      ),
    })),
  ];

  return (
    <>
      <Card className="user-website-filter-panel" size="small">
        <Form
          name="user-website-filter"
          onFinish={onSubmit}
          onFinishFailed={globalHandleFailed(form)}
          autoComplete="off"
          form={form}
          layout="vertical"
        >
          <Form.Item name="IsActive" hidden>
            <Input />
          </Form.Item>
          <SelectBase
            value="member"
            showAllOption={false}
            aria-label="Loại danh sách"
            className="w-full"
            options={[
              { value: "customer", label: "Khách hàng" },
              { value: "member", label: "Thành viên" },
            ]}
            onChange={(value) => value === "customer" && router.push(AppRoutes.customer.url)}
          />
          <Form.Item
            name="Status"
            label={
              <span className="user-website-filter-label">
                Trạng thái <span>*</span>
              </span>
            }
          >
            <UserWebsiteStatusSelect allowClear placeholder="Chọn" />
          </Form.Item>
          <Form.Item
            name="Type"
            label={
              <span className="user-website-filter-label">
                Nhận diện KH <span>*</span>
              </span>
            }
          >
            <UserWebsiteTypeSelect allowClear placeholder="Chọn" />
          </Form.Item>
          <div className="user-website-date-filter">
            <span className="user-website-filter-label">
              Thời gian <span>*</span>
            </span>
            <DateFilter form={form} />
          </div>
          <SearchInput
            form={form}
            placeholder="Tìm theo tên, số điện thoại, zalo, facebook"
            handleRefresh={handleRefresh}
            searchButtonLabel="Tìm kiếm"
          />
        </Form>
      </Card>
      <section className="user-website-results-heading">
        <div className="user-website-heading">
          <TitlePage title="THÀNH VIÊN ĐĂNG KÝ" />
          <Segmented
            aria-label="Kiểu hiển thị thành viên"
            options={[
              { value: "list", icon: <List size={16} /> },
              { value: "card", icon: <LayoutGrid size={16} /> },
            ]}
            onChange={(value) => {
              router.push(
                `${pathname}?${objToQueryString({
                  ...model,
                  view: value,
                })}`
              );
            }}
            value={model?.view ?? "list"}
          />
        </div>
        <Tabs
          className="user-website-type-tabs"
          activeKey={activeType}
          items={typeTabs}
          onChange={(key) => {
            const Type = key === "all" ? undefined : Number(key);
            form.setFieldsValue({ Type });
            form.submit();
          }}
        />
      </section>
    </>
  );
};

export default UserWebsiteFilter;
