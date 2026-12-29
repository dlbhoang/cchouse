import { Form, Input, Space } from "antd";

import { DistrictSelect } from "@/lib/components/shared/MySelect/Address/DistrictSelect";
import { ProvinceSelect } from "@/lib/components/shared/MySelect/Address/ProvinceSelect";
import { StreetSelect } from "@/lib/components/shared/MySelect/Address/StreetSelect";
import { WardSelect } from "@/lib/components/shared/MySelect/Address/WardSelect";
import { SubAddressSelect } from "@/lib/components/shared/MySelect/Property/SubAddressSelect";
import { PROPERTY_EDITOR_SELECT_PROPS } from "../../property/form/propAddEdit/select-props";

type Props = {
  /** "Old" cho địa chỉ cũ nhập thêm. */
  prefix?: "" | "Old";
  isNew?: boolean;
};

const required = (what: string) => [{ required: true, message: `Vui lòng ${what}.` }];

const AddressFields = ({ prefix = "", isNew = false }: Props) => {
  const form = Form.useFormInstance();
  const field = (name: string) => `${prefix}${name}`;
  const province = Form.useWatch(field("ProvinceId"), form);
  const district = Form.useWatch(field("DistrictId"), form);
  const ward = Form.useWatch(field("WardId"), form);
  const clear = (...names: string[]) =>
    form.setFieldsValue(Object.fromEntries(names.map((name) => [field(name), undefined])));

  return (
    <>
      <Form.Item label="Tỉnh / thành phố" name={field("ProvinceId")} rules={required("chọn tỉnh / thành phố")}>
        <ProvinceSelect {...PROPERTY_EDITOR_SELECT_PROPS} allowClear={false} onChange={() => clear("DistrictId", "WardId", "StreetId")} />
      </Form.Item>
      <Form.Item label="Quận / huyện" name={field("DistrictId")} hidden={isNew} rules={isNew ? undefined : required("chọn quận / huyện")}>
        <DistrictSelect {...PROPERTY_EDITOR_SELECT_PROPS} parentVal={province?.toString()} onChange={() => clear("WardId", "StreetId")} />
      </Form.Item>
      <Form.Item label="Phường / xã" name={field("WardId")} rules={required("chọn phường / xã")}>
        <WardSelect
          {...PROPERTY_EDITOR_SELECT_PROPS}
          isNew={isNew}
          parentVal={(isNew ? province : district)?.toString()}
          onChange={() => clear("StreetId")}
          onDistrictChange={(id) => {
            if (isNew && id && id > 0) form.setFieldValue(field("DistrictId"), id);
          }}
        />
      </Form.Item>
      <Form.Item label="Tên đường" name={field("StreetId")} rules={required("chọn tên đường")}>
        <StreetSelect
          {...PROPERTY_EDITOR_SELECT_PROPS}
          scopeByWard
          allowProposal
          proposalButton
          isNew={isNew}
          districtId={district}
          parentVal={ward?.toString()}
        />
      </Form.Item>
      <Space.Compact block>
        <Form.Item label="Số nhà" name={field("AddressNumber")} rules={[...required("nhập số nhà"), { max: 100, message: "Tối đa 100 kí tự." }]} className="project-row__number">
          <Input />
        </Form.Item>
        <Form.Item name={field("SubAddress")} className="project-row__sub">
          <SubAddressSelect {...PROPERTY_EDITOR_SELECT_PROPS} />
        </Form.Item>
      </Space.Compact>
    </>
  );
};

export default AddressFields;
