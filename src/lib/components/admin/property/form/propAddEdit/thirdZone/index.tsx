import { InputNumber as LucideInputNumber } from "@/lib/components/antd-lucide";
import {
  Col,
  Form,
  FormInstance,
  Input,
  Row,
  Typography,
} from "antd";
import { AdvStructures } from "@/lib/components/shared/MyFormItem/AdvStructures";
import { FloorSelect } from "@/lib/components/shared/MySelect/FloorSelect";
import { ETransType } from "@/lib/core/enum";
import { PROPERTY_EDITOR_SELECT_PROPS } from "../select-props";

// Types
interface Props {
  isFull: boolean;
  form: FormInstance;
}

interface AreaProps {
  hidden: boolean;
  isFull: boolean;
  form: FormInstance;
}

interface DimensionFieldProps {
  label: string;
  name: string | string[];
}

// Common configurations
const DIMENSION_SUFFIX = <Typography.Text type="secondary">m</Typography.Text>;
const AREA_SUFFIX = (
  <Typography.Text type="secondary">
    m<sup>2</sup>
  </Typography.Text>
);

// Reusable components
const DimensionField = ({ label, name }: DimensionFieldProps) => (
  <div className="property-area-field">
    <Form.Item label={label} name={name}>
      <LucideInputNumber placeholder="0" style={{ width: "100%" }} suffix={DIMENSION_SUFFIX} />
    </Form.Item>
  </div>
);

const AreaField = ({ label, name }: DimensionFieldProps) => (
  <div className="property-area-field">
    <Form.Item label={<Typography.Text>{label}</Typography.Text>} name={name}>
      <LucideInputNumber placeholder="0" style={{ width: "100%" }} suffix={AREA_SUFFIX} />
    </Form.Item>
  </div>
);

const QuickDimensionField = ({ label, name }: DimensionFieldProps) => (
  <Col lg={12} xl={6} xs={12}>
    <Form.Item label={label} name={name}>
      <LucideInputNumber placeholder="0" style={{ width: "100%" }} suffix={DIMENSION_SUFFIX} />
    </Form.Item>
  </Col>
);

const QuickAreaField = ({ label, name }: DimensionFieldProps) => (
  <Col lg={12} xl={6} xs={12}>
    <Form.Item label={<Typography.Text>{label}</Typography.Text>} name={name}>
      <LucideInputNumber placeholder="0" style={{ width: "100%" }} suffix={AREA_SUFFIX} />
    </Form.Item>
  </Col>
);

// Hidden fields configuration
const HIDDEN_FIELDS = [
  ["PropAddress", "WidthLegal"],
  ["PropAddress", "LengthLegal"],
  ["PropAddress", "BackSideLegal"],
  ["PropAddress", "AreaLegal"],
];

const Area = ({ hidden, isFull, form }: AreaProps) => {
  if (!isFull) {
    return (
      <Row gutter={12}>
        <QuickDimensionField label="Chiều rộng thực tế (m)" name="Width" />
        <QuickDimensionField label="Chiều dài thực tế (m)" name="Length" />
        <QuickDimensionField label="Mặt hậu thực tế (m)" name="BackSide" />
        <QuickAreaField label="Tổng DTTT (m²)" name="Area" />
        <Col lg={12} xl={6} xs={12}>
          <Form.Item label="Số lầu" name="Floors" rules={[{ required: true }]}>
            <FloorSelect {...PROPERTY_EDITOR_SELECT_PROPS} />
          </Form.Item>
        </Col>
      </Row>
    );
  }

  return (
    <div className="property-area-groups">
      <div className="property-area-group">
        <div className="property-area-group__title">Kích thước thực tế</div>
        <div className="property-area-group__grid">
          <AreaField label="Tổng DTTT" name="Area" />
          <DimensionField label="Chiều rộng thực tế" name="Width" />
          <DimensionField label="Chiều dài thực tế" name="Length" />
          <DimensionField label="Mặt hậu thực tế" name="BackSide" />
        </div>
      </div>

      {hidden ? (
        HIDDEN_FIELDS.map((field) => (
          <Form.Item key={field.toString()} name={field} hidden>
            <Input />
          </Form.Item>
        ))
      ) : (
        <div className="property-area-group">
          <div className="property-area-group__title">Theo công nhận (sổ hồng)</div>
          <div className="property-area-group__grid">
            <AreaField label="Tổng DTCN" name={["PropAddress", "AreaLegal"]} />
            <DimensionField
              label="Chiều rộng theo CN"
              name={["PropAddress", "WidthLegal"]}
            />
            <DimensionField
              label="Chiều dài theo CN"
              name={["PropAddress", "LengthLegal"]}
            />
            <DimensionField
              label="Mặt hậu theo CN"
              name={["PropAddress", "BackSideLegal"]}
            />
          </div>
        </div>
      )}

      <div className="property-area-group property-area-group--structure">
        <div className="property-area-group__title">Diện tích sàn & Kết cấu</div>
        <div className="property-area-group__grid">
          <AreaField label="Tổng DT sàn" name="FloorArea" />
          <div className="property-area-field property-area-field--structure">
            <Form.Item
              label="Kết cấu"
              name="AdvStructures"
              required
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (Number(getFieldValue("Floors")) >= 0) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Kết cấu không để trống!"));
                  },
                }),
              ]}
            >
              <AdvStructures
                form={form}
                selectProps={PROPERTY_EDITOR_SELECT_PROPS}
                namePath={{
                  BasementItem: "Basement",
                  FloorsItem: "Floors",
                  StructuresItem: "Structures",
                }}
              />
            </Form.Item>
          </div>
        </div>
      </div>
    </div>
  );
};

const ThirdZone = ({ form, isFull }: Props) => {
  const transTypeWatch = Form.useWatch("TransType", form);
  return (
    <Area
      hidden={Number(transTypeWatch) === ETransType.rent}
      isFull={isFull}
      form={form}
    />
  );
};

export default ThirdZone;
