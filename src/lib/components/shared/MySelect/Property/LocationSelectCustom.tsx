import { Check, ChevronDown, RotateCcw } from "lucide-react";
import {
  Button,
  Col,
  Checkbox,
  Dropdown,
  Form,
  FormInstance,
  Radio,
  Row,
  theme,
  Typography,
} from "antd";
import { useEffect, useState, type ReactNode } from "react";

import { useAdminContext } from "@/lib/stored";

const { useToken } = theme;

type Props = {
  form: FormInstance;
  locationName: string;
  locationFeatureName: string;
  multipleFeatures?: boolean;
  mapMode?: boolean;
  hideFeatures?: boolean;
};
export const LocationSelectCustom = ({
  form,
  locationName,
  locationFeatureName,
  multipleFeatures = false,
  mapMode = false,
  hideFeatures = false,
}: Props) => {
  const { enumList } = useAdminContext();

  const locationWatch = Form.useWatch("Location", form);
  const locationFeatureWatch = Form.useWatch(locationFeatureName, form);

  const [location, setLocation] = useState<string>();
  const [feature, setFeature] = useState<string>();
  const [open, setOpen] = useState(false);
  const handleApply = () => {
    form.submit();
    setOpen(false);
  };

  const { token } = useToken();

  const contentStyle = {
    backgroundColor: token.colorBgElevated,
    border: 0,
    borderRadius: 16,
    boxShadow:
      "0 4px 4px 0 rgba(0, 0, 0, 0.25), inset 0 0 0 1px #E5E5E5",
    width: 300,
    padding: 0,
  };

  const propertySection = (content: ReactNode) =>
    mapMode ? content : <div className="property-location-section">{content}</div>;

  const locationField = (
    <Form.Item
      name={locationName}
      className={mapMode ? "map-location-radio-item" : "property-location-radio-item"}
    >
      <Radio.Group
        className={mapMode ? "map-location-radio-group" : "property-location-radio-group"}
        onChange={mapMode ? handleApply : undefined}
      >
        <Radio value={1}>Mặt tiền</Radio>
        <Radio value={2}>Hẻm</Radio>
      </Radio.Group>
    </Form.Item>
  );

  const featureFields = hideFeatures ? null : multipleFeatures ? (
    <>
      {propertySection(
        <>
          <Typography.Text strong className="property-location-section-heading">
            Đặc điểm vị trí
          </Typography.Text>
          <Checkbox.Group
            className="property-location-feature-group"
            value={Array.isArray(locationFeatureWatch) ? locationFeatureWatch : []}
            onChange={(values) => form.setFieldValue(locationFeatureName, values)}
          >
            <Row>
              {enumList.LocationFeature.filter((e) => e.Value <= 4).map((e) => (
                <Col key={e.Value} xs={12}>
                  <Checkbox value={e.Value}>{e.Name}</Checkbox>
                </Col>
              ))}
            </Row>
          </Checkbox.Group>
        </>
      )}
      {propertySection(
        <>
          <Typography.Text strong className="property-location-section-heading">
            Đặc điểm nổi bật
          </Typography.Text>
          <Checkbox.Group
            className="property-location-feature-group"
            value={Array.isArray(locationFeatureWatch) ? locationFeatureWatch : []}
            onChange={(values) => form.setFieldValue(locationFeatureName, values)}
          >
            <Row>
              {enumList.LocationFeature.filter((e) => e.Value > 4).map((e) => (
                <Col key={e.Value} xs={12}>
                  <Checkbox value={e.Value}>{e.Name}</Checkbox>
                </Col>
              ))}
            </Row>
          </Checkbox.Group>
        </>
      )}
    </>
  ) : (
    propertySection(
      <Form.Item
        name={locationFeatureName}
        className={
          mapMode
            ? "map-location-radio-item map-location-feature-item"
            : "property-location-feature-item"
        }
      >
        <Radio.Group
          className={
            mapMode
              ? "map-location-feature-group"
              : "property-location-feature-group"
          }
          onChange={mapMode ? handleApply : undefined}
        >
          {mapMode ? (
            enumList.LocationFeature.filter((e) => e.Value <= 4).map((e) => (
              <Radio key={e.Value} value={e.Value}>
                {e.Name}
              </Radio>
            ))
          ) : (
            <Row>
              {enumList.LocationFeature.filter((e) => e.Value <= 4).map((e) => (
                <Col key={e.Value} xs={12}>
                  <Radio value={e.Value}>{e.Name}</Radio>
                </Col>
              ))}
            </Row>
          )}
        </Radio.Group>
      </Form.Item>
    )
  );

  const popupRender = () => (
    <div
      className={
        mapMode
          ? "map-location-dropdown-content"
          : "property-location-dropdown-content"
      }
      style={mapMode ? undefined : contentStyle}
    >
      {mapMode ? (
        <>
          <Typography.Text strong>Vị trí</Typography.Text>
          {locationField}
          {featureFields}
        </>
      ) : (
        <>
          <div className="property-location-body">
            {propertySection(
              <>
                <Typography.Text strong className="property-location-section-heading">
                  Vị trí
                </Typography.Text>
                {locationField}
              </>
            )}
            {featureFields}
          </div>
          <div className="property-location-dropdown-actions">
            <Button
              className="property-location-reset-btn"
              htmlType="button"
              onClick={() => {
                form.resetFields([locationFeatureName, locationName]);
                handleApply();
              }}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Đặt lại
            </Button>
            <button
              type="button"
              className="property-location-apply-btn"
              onClick={handleApply}
            >
              <Check size={16} aria-hidden="true" />
              Áp dụng
            </button>
          </div>
        </>
      )}
    </div>
  );

  useEffect(() => {
    if (locationWatch) {
      if (locationWatch === 1) setLocation("Mặt tiền");
      else setLocation("Hẻm");
    } else setLocation(undefined);
  }, [locationWatch]);

  useEffect(() => {
    const values = Array.isArray(locationFeatureWatch)
      ? locationFeatureWatch
      : locationFeatureWatch == null || locationFeatureWatch === ""
        ? []
        : [locationFeatureWatch];
    setFeature(
      values
        .map((value) =>
          enumList.LocationFeature.find((x) => x.Value === Number(value))?.Name
        )
        .filter(Boolean)
        .join(", ") || undefined
    );
  }, [enumList.LocationFeature, locationFeatureWatch]);

  return (
    <Dropdown
      trigger={["click"]}
      transitionName={mapMode ? "map-filter-popup" : undefined}
      align={mapMode ? undefined : { offset: [-1, 1] }}
      popupRender={popupRender}
      overlayClassName={
        mapMode ? "map-location-dropdown" : "property-location-dropdown"
      }
      open={open}
      onOpenChange={setOpen}
    >
      <button
        type="button"
        style={{ textAlign: "left" }}
        aria-label="Vị trí"
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`property-custom-dropdown-trigger property-location-trigger ${
          open ? "is-open" : ""
        } ${location || feature ? "has-value" : ""}`}
      >
        <span className="property-custom-dropdown-label">
          Vị trí
        </span>
        <Typography.Text ellipsis className="property-custom-dropdown-value">
          {location && feature ? `${location}, ${feature}` : location || feature || ""}
        </Typography.Text>
        <ChevronDown
          className="property-custom-dropdown-arrow"
          size={16}
          aria-hidden="true"
        />
      </button>
    </Dropdown>
  );
};
