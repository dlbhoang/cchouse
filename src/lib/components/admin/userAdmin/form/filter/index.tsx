import { Button, Col, Form, Input, Row, Select, Space, Tooltip } from "antd";
import MobileFilter from "@/lib/components/shared/MobileFilter";
import { Building2, Plus, RotateCcw, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { FilterField } from "@/lib/components/shared/MyFormItem/FilterField";
import { ManagerSelect } from "@/lib/components/shared/MySelect/UserAdmin/ManagerSelect";
import { RoleSelect } from "@/lib/components/shared/MySelect/RoleSelect";
import { BranchSelect } from "@/lib/components/shared/MySelect/BranchSelect";
import { baseFilter } from "@/lib/core/configs/appConst";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import { ICountItem } from "@/lib/interfaces/base/ICountStatus";
import { IUserAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import { useAdminContext } from "@/lib/stored";
import departmentApi from "@/services/api/departmentApi";
import userAdminApi from "@/services/api/userAdmin/userAdminApi";

type Props = {
  model?: IUserAdminOpts;
  onSubmit: (values: IUserAdminOpts) => void;
};

const UserAdminFilter = ({ model, onSubmit }: Props) => {
  const [form] = Form.useForm<IUserAdminOpts>();
  const [countStatus, setCountStatus] = useState<ICountItem[]>([]);
  const router = useRouter();
  const { data: departments, isLoading: loadingDepartments } = departmentApi.useGet("", undefined, 1, 1000);
  const { enumList, smallScreen } = useAdminContext();
  const statusOptions = enumList.UserStatus.map((item) => ({
    value: item.Value,
    label: `${item.Name} (${countStatus.find((status) => status.Id === item.Value)?.Count ?? 0})`,
  }));

  if (!statusOptions.some((item) => item.value === 4)) {
    statusOptions.push({
      value: 4,
      label: `Từ chối (${countStatus.find((status) => status.Id === 4)?.Count ?? 0})`,
    });
  }

  useEffect(() => {
    const fetch = async () => {
      const result = await userAdminApi.countStatus(model);
      setCountStatus(result.data);
    };
    fetch();
  }, [model]);

  const onFinish = async (item: IUserAdminOpts) => {
    onSubmit(item);
  };

  const handleRefresh = () => {
    form.resetFields();
    onSubmit({ ...baseFilter, Status: 1 });
  };

  useEffect(() => {
    if (model) {
      form.setFieldsValue({
        ...model,
        Status: model.Status ?? 1,
      });
    }
  }, [form, model]);

  return (
    <Form
      name="basic"
      className="user-admin-filter"
      onFinish={onFinish}
      autoComplete="off"
      form={form}
      layout="vertical"
    >
      <MobileFilter>
      <div className="mb-4 mt-2 grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-[repeat(6,minmax(0,1fr))_auto_auto]">
        <FilterField label="Chi nhánh">
          <Form.Item name="BranchId" noStyle>
            <BranchSelect placeholder="Chọn" />
          </Form.Item>
        </FilterField>
        <FilterField label="Quản lý bởi">
          <Form.Item name="ManagedBy" noStyle>
            <ManagerSelect placeholder="Chọn" />
          </Form.Item>
        </FilterField>
        <FilterField label="Chức vụ">
          <Form.Item name="RoleId" noStyle>
            <RoleSelect placeholder="Chọn" />
          </Form.Item>
        </FilterField>
        <FilterField label="Tìm mã, tên">
          <Form.Item name="Search" noStyle>
            <Input placeholder="Nhập mã, tên" />
          </Form.Item>
        </FilterField>
        <FilterField label="Phòng ban">
          <Form.Item name="Department" noStyle>
            <Select
              placeholder="Chọn"
              allowClear
              showSearch
              loading={loadingDepartments}
              options={departments?.data.map(({ Name }) => ({ value: Name, label: Name }))}
            />
          </Form.Item>
        </FilterField>
        <FilterField label="Trạng thái hoạt động">
          <Form.Item name="Status" noStyle>
            <Select
              placeholder="Chọn"
              options={statusOptions}
              onChange={() => {
                form.setFieldsValue({ pageIndex: 1 });
                form.submit();
              }}
            />
          </Form.Item>
        </FilterField>
        <Button className="h-10" type="primary" htmlType="submit" icon={<Search className="size-4" />}>
          Tìm kiếm
        </Button>
        <Tooltip title="Đặt lại bộ lọc">
          <Button className="h-10 w-10" aria-label="Đặt lại bộ lọc" icon={<RotateCcw className="size-4" />} onClick={handleRefresh} />
        </Tooltip>
      </div>
      </MobileFilter>
      <Row>
        <Col span={24}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <TitlePage title={`Quản lý ${AppRoutes.userAdmin.name}`} />
            <Space wrap>
              <Button
                icon={<Building2 className="size-4" />}
                onClick={() => router.push(AppRoutes.branch.url)}
              >
                Chi nhánh
              </Button>
              <Button
                type="primary"
                icon={<Plus className="size-4" />}
                style={{ backgroundColor: "#0588f0", borderColor: "#0588f0" }}
                aria-label="Thêm mới nhân viên"
                onClick={() => router.push(`${AppRoutes.userAdmin.url}/add`)}
              >
                {!smallScreen && "Thêm mới"}
              </Button>
            </Space>
          </div>
        </Col>
      </Row>
    </Form>
  );
};

export default UserAdminFilter;
