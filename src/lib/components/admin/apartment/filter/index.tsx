import { Badge, Button, Form, Input, Popover } from "antd";
import { ListFilter, Search } from "lucide-react";
import { useEffect } from "react";

import "@/lib/components/admin/property/filter/property-filter.css";
import { AddressSelectCustom } from "@/lib/components/shared/MySelect/Address/AddressSelectCustom";
import SelectBase from "@/lib/components/shared/MySelect/base/SelectBase";
import { LawSelect } from "@/lib/components/shared/MySelect/Property/LawsSelect";
import { PropTypeSelect } from "@/lib/components/shared/MySelect/Property/PropTypeSelect";
import type { AddressOpts } from "@/lib/interfaces/filter/ISearchOptions";
import { apartmentStatuses } from "@/services/api/apartment/IApartment";

type Props = {
  model: AddressOpts;
  onSubmit: (values: Partial<AddressOpts>) => void;
};

// Panel Khu vực chỉ gắn vào form khi mở, nên giữ giá trị bằng ô ẩn.
const addressFields = ["ProvinceId", "DistrictId", "WardId", "StreetId", "IsNewAddress"];
const projectFields = ["ProjectStatus", "ProjectType", "ProjectLaw"];

const ApartmentFilter = ({ model, onSubmit }: Props) => {
  const [form] = Form.useForm();

  useEffect(() => {
    const { search, ...rest } = model as Record<string, any>;
    form.setFieldsValue({
      search,
      ...Object.fromEntries([...addressFields, ...projectFields].map((name) => [name, rest[name]])),
      IsNewAddress: rest.IsNewAddress === "true",
    });
  }, [form, model]);

  return (
    <Form
      form={form}
      autoComplete="off"
      onFinish={({ IsNewAddress, ...values }) =>
        onSubmit({ ...values, search: values.search?.trim(), ...(IsNewAddress ? { IsNewAddress } : {}) })
      }
    >
      <div className="property-filter-card property-filter-list-card project-filter">
        {addressFields.map((name) => (
          <Form.Item key={name} name={name} hidden>
            <Input />
          </Form.Item>
        ))}
        <div className="property-filter-search-row">
          <div className="property-search-combo">
            <div className="property-search-input-wrap">
              <Form.Item name="search" className="w-full">
                <Input placeholder="Tìm kiếm chung cư" aria-label="Tìm kiếm chung cư" allowClear />
              </Form.Item>
            </div>
          </div>
          <div className="property-region-field">
            <AddressSelectCustom
              form={form}
              nameProvince="ProvinceId"
              nameDistrict="DistrictId"
              nameWard="WardId"
              nameStreet="StreetId"
              nameAddressNumber="AddressNumber"
              isHiddenField
              hideParcelFields
            />
          </div>
          <Form.Item name="ProjectStatus" noStyle>
            <SelectBase placeholder="Tình trạng" aria-label="Tình trạng" showSearch={false} options={apartmentStatuses} className="project-filter-status" />
          </Form.Item>
          <Button type="primary" htmlType="submit" icon={<Search size={16} />} className="property-filter-search-btn">
            Tìm kiếm
          </Button>
          <Popover
            trigger="click"
            placement="bottomRight"
            forceRender
            content={
              <div className="project-filter-more">
                <Form.Item name="ProjectType" label="Loại hình" labelCol={{ span: 24 }}>
                  <PropTypeSelect placeholder="Tất cả" />
                </Form.Item>
                <Form.Item name="ProjectLaw" label="Pháp lý" labelCol={{ span: 24 }}>
                  <LawSelect onlyMain placeholder="Tất cả" />
                </Form.Item>
                <Button type="primary" block onClick={form.submit}>Áp dụng</Button>
              </div>
            }
          >
            <Badge count={[model.ProjectType, model.ProjectLaw].filter(Boolean).length} size="small">
              <Button icon={<ListFilter size={16} />} className="property-filter-more-btn">Lọc thêm</Button>
            </Badge>
          </Popover>
        </div>
      </div>
    </Form>
  );
};

export default ApartmentFilter;
