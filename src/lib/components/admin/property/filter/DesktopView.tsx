import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import {Select as LucideSelect } from "@/lib/components/antd-lucide";
import {Button, Checkbox, Flex, Form, FormInstance, Input, Segmented, Tooltip, type SelectProps} from "antd";

import {
  Check,
  ListFilterPlus,
  RefreshCw,
  RotateCcw,
  X,
  Search,
} from "lucide-react";
import { useState } from "react";
import { useAdminContext } from "@/lib/stored";
import { AdvPropSearch } from "@/lib/components/shared/MyFormItem/AdvPropSearch";
import { AreaFilter } from "@/lib/components/shared/MyFormItem/AreaFilter";
import { AuctionCheckbox } from "@/lib/components/shared/MyFormItem/AuctionCheckbox";
import { CountRangeFilter } from "@/lib/components/shared/MyFormItem/CountRangeFilter";
import { DateFilter } from "@/lib/components/shared/MyFormItem/DateFilter";
import { FloatingField } from "@/lib/components/shared/MyFormItem/FloatingField";
import { PriceFilter } from "@/lib/components/shared/MyFormItem/PriceFilter";
import { AddressSelectCustom } from "@/lib/components/shared/MySelect/Address/AddressSelectCustom";
import { CustomerTypeSelect } from "@/lib/components/shared/MySelect/Customer/CustomerTypeSelect";
import { ApartmentUnitTypeSelect } from "@/lib/components/shared/MySelect/apartment-unit-type";
import { DirectionSelect } from "@/lib/components/shared/MySelect/DirectionSelect";
import { FurnitureSelect } from "@/lib/components/shared/MySelect/FurnitureSelect";
import { LawSelect } from "@/lib/components/shared/MySelect/Property/LawsSelect";
import { LocationSelectCustom } from "@/lib/components/shared/MySelect/Property/LocationSelectCustom";
import { PropTypeSelect } from "@/lib/components/shared/MySelect/Property/PropTypeSelect";
import { TransStatusSelect } from "@/lib/components/shared/MySelect/Property/TransStatusSelect";
import { UserAdminSelect } from "@/lib/components/shared/MySelect/UserAdmin/UserAdminSelect";
import { ETransType } from "@/lib/core/enum";
import { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import { additionalFilterSummary, hasAdvancedFilters } from "./activeFilters";
import { HIDDEN_FIELDS } from "./config";
import "./property-filter.css";

type DesktopViewProps = {
  form: FormInstance<IPropAdminOpts>;
  model: IPropAdminOpts;
  handleRefresh: () => void;
  mapMode?: boolean;
  unitMode?: boolean;
};

export const DesktopView = ({
  form,
  model,
  handleRefresh,
  mapMode = false,
  unitMode = false,
}: DesktopViewProps) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const { enumList, listUserAdmin } = useAdminContext();
  const additionalFilters = additionalFilterSummary(model, {
    Direction: Object.fromEntries(enumList.Direction.map((item) => [item.Value, item.Name])),
    Legal: Object.fromEntries(enumList.Law.map((item) => [item.Value, item.Name])),
    CustomerType: Object.fromEntries(enumList.CustomerType.map((item) => [item.Value, item.Name])),
    UserAdminId: Object.fromEntries(listUserAdmin.map((item) => [item.Id, item.Name])),
  });
  const transTypeValue = Form.useWatch("TransType", form) ?? ETransType.sell;
  const directionOptions = useAdminContext((state) => state.enumList.Direction)
    .filter((item) => item.Name.trim().toLocaleLowerCase("vi") !== "tất cả")
    .sort((a, b) => {
      const directionOrder = [
        "Bắc",
        "Đông Bắc",
        "Đông",
        "Đông Nam",
        "Nam",
        "Tây Nam",
        "Tây",
        "Tây Bắc",
      ];
      return directionOrder.indexOf(a.Name) - directionOrder.indexOf(b.Name);
    })
    .map((item) => ({ label: item.Name, value: item.Value }));
  const customerTypeOptions = useAdminContext((state) => state.enumList.CustomerType)
    .filter((item) => item.Name.trim().toLocaleLowerCase("vi") !== "tìm chủ")
    .map((item) => ({ label: item.Name, value: item.Value }));
  const mapFurnitureOptions = [
    "Đang ở",
    "Nội thất cơ bản",
    "Nội thất cao cấp",
    "Không nội thất",
    "Bàn giao thô",
  ].map((label) => ({ label, value: label }));
  const customerDropdownPlacements: SelectProps["builtinPlacements"] = {
    bottomLeft: {
      points: ["tl", "bl"],
      offset: [0, 4],
      overflow: { adjustX: true, adjustY: false, shiftY: false },
      htmlRegion: "visible",
      dynamicInset: false,
    },
  };
  const propertyCustomerDropdownPlacements: SelectProps["builtinPlacements"] = {
    bottomLeft: {
      ...customerDropdownPlacements.bottomLeft,
      offset: [1, 7],
    },
  };

  return (
    <Flex
      vertical
      gap={16}
      className={`property-filter-card ${mapMode ? "property-filter-map-card" : "property-filter-list-card"}`}
    >
      {HIDDEN_FIELDS.filter((e) => e !== "TransType").map((e) => (
        <Form.Item key={e} name={e} hidden>
          <Input />
        </Form.Item>
      ))}
      {!mapMode && (
        <Form.Item name="LocationFeatures" hidden>
          <Checkbox.Group options={[]} />
        </Form.Item>
      )}

      {/* Hàng 1: tìm kiếm + khu vực + trạng thái + actions */}
      <div className="property-filter-search-row">
        <Form.Item name="TransType" className="property-trans-type-form-item">
          {mapMode ? (
            <Segmented
              className="property-trans-type-map-segmented"
              value={transTypeValue}
              options={[
                { label: "Mua bán", value: ETransType.sell },
                { label: "Cho thuê", value: ETransType.rent },
              ]}
              onChange={(value) => {
                form.setFieldValue("TransType", value);
                form.submit();
              }}
            />
          ) : (
            <LucideSelect
              className="property-trans-type-select"
              classNames={{ popup: { root: "property-trans-type-dropdown" } }}
              options={[
                { label: "Mua bán", value: ETransType.sell },
                { label: "Cho thuê", value: ETransType.rent },
              ]}
              onChange={() => form.submit()}
            />
          )}
        </Form.Item>

        <div className="property-search-combo">
          <div className="property-search-input-wrap">
            <AdvPropSearch
              form={form}
              placeholder={
                mapMode ? "Tìm kiếm bất động sản" : "Tìm kiếm bất động sản..."
              }
              handleRefresh={handleRefresh}
              showVoice={!mapMode}
              suggest={!unitMode}
              dropdownAlignOffset={!mapMode ? [-13, 1] : undefined}
            />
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
            mapMode={mapMode}
          />
        </div>

        <FloatingField label="Trạng thái" required>
          <Form.Item name="Status" className="property-status-form-item">
            <TransStatusSelect
              mode="multiple"
              transType={model?.TransType || ETransType.sell}
              placeholder="Trạng thái"
              classNames={{ popup: { root: "property-admin-status-dropdown" } }}
              allowClear
            />
          </Form.Item>
        </FloatingField>

        <Button
          type="primary"
          htmlType="submit"
          icon={<Search size={16} />}
          className="property-filter-search-btn"
        >
          Tìm kiếm
        </Button>

        <Button
          htmlType="button"
          icon={<RotateCcw size={16} />}
          className="property-filter-reset-btn"
          onClick={handleRefresh}
          aria-label="Làm mới bộ lọc"
        />
      </div>

      {/* Hàng 2 */}
      <div className="property-filter-row">
        <Form.Item className="property-field-item property-location-item">
          <LocationSelectCustom
            form={form}
            locationName="Location"
            locationFeatureName={mapMode ? "LocationFeature" : "LocationFeatures"}
            multipleFeatures={!mapMode}
            hideFeatures={unitMode}
            mapMode={mapMode}
          />
        </Form.Item>

        {!mapMode && (
          <>
            <Form.Item className="property-field-item property-price-item">
              <PriceFilter form={form} />
            </Form.Item>

            <Form.Item className="property-field-item property-area-item">
              <FloatingField label="Diện tích">
                <AreaFilter form={form} adminMode />
              </FloatingField>
            </Form.Item>

            <Form.Item
              name="Direction"
              className="property-field-item property-direction-item"
            >
              <DirectionSelect mode="multiple" placeholder="Hướng" />
            </Form.Item>

            <div className="property-field-item property-proptype-item">
              <FloatingField label={unitMode ? "Loại chung cư" : "Loại BĐS"}>
                <Form.Item name="PropTypeIds" noStyle>
                  {unitMode ? (
                    <ApartmentUnitTypeSelect
                      mode="multiple"
                      exclude={[5, 6]} // Nhà phố, Biệt thự thuộc danh sách nhà ở
                      placeholder="Loại chung cư"
                      showSearch={false}
                      classNames={{ popup: { root: "property-admin-proptype-dropdown" } }}
                    />
                  ) : (
                    <PropTypeSelect
                      mode="multiple"
                      placeholder="Loại BĐS"
                      showSearch={false}
                      classNames={{ popup: { root: "property-admin-proptype-dropdown" } }}
                    />
                  )}
                </Form.Item>
              </FloatingField>
            </div>
          </>
        )}

        <Tooltip trigger={["hover", "focus"]} title={additionalFilters.length ? <ul className="property-filter-summary">{additionalFilters.map((item) => <li key={item}>{item}</li>)}</ul> : undefined}>
        <Button
          htmlType="button"
          icon={<ListFilterPlus size={16} />}
          className={`property-filter-more-btn ${mapMode && hasAdvancedFilters(model) ? "is-active" : ""} ${moreOpen ? "is-open" : ""}`}
          aria-expanded={moreOpen}
          aria-haspopup="dialog"
          aria-label={additionalFilters.length ? `Lọc thêm, ${additionalFilters.length} bộ lọc đã chọn` : "Lọc thêm"}
          onClick={() => setMoreOpen(true)}
        >
          Lọc thêm
          {additionalFilters.length > 0 && <span className="property-more-count">{additionalFilters.length}</span>}
        </Button>
        </Tooltip>
      </div>

      <LucideModal
        title="Bộ lọc"
        open={moreOpen}
        onCancel={() => setMoreOpen(false)}
        centered
        width={384}
        className={`property-filter-more-modal ${mapMode ? "map-filter-more-modal" : ""}`}
        transitionName={mapMode ? "map-filter-modal" : undefined}
        closeIcon={
          <span style={{ color: "#0B172A", display: "flex", lineHeight: 1 }}>
            <X size={20} strokeWidth={2} />
          </span>
        }
        footer={
          <div className="property-filter-drawer-footer">
            <Button
              type="default"
              htmlType="button"
              className="property-filter-drawer-clear-btn"
              onClick={() => {
                handleRefresh();
                setMoreOpen(false);
              }}
            >
              <RefreshCw
                className="property-drawer-reset-icon"
                size={16}
                strokeWidth={2}
              />
              Đặt lại
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              className="property-filter-drawer-apply-btn"
              onClick={() => {
                form.submit();
                setMoreOpen(false);
              }}
            >
              <Check
                className="property-drawer-check-icon"
                size={16}
                strokeWidth={2}
              />
              Áp dụng
            </Button>
          </div>
        }
        styles={{
          header: {
            borderBottom: "1px solid #e5e5e5",
            padding: "16px 24px",
            background: "#fff",
          },
          body: { background: "#fff", padding: "24px 16px" },
          footer: {
            borderTop: "1px solid #e5e5e5",
            padding: "16px 24px",
            background: "#fff",
          },
          content: {
            borderRadius: "16px",
            overflow: "hidden",
            padding: 0,
          },
        }}
      >
        <Flex vertical gap={16} className="property-filter-more-body">
          <div className="property-filter-drawer-toggle">
            <button
              type="button"
              className={transTypeValue === ETransType.sell ? "active" : ""}
              onClick={() => form.setFieldValue("TransType", ETransType.sell)}
            >
              Tìm mua
            </button>
            <button
              type="button"
              className={transTypeValue === ETransType.rent ? "active" : ""}
              onClick={() => form.setFieldValue("TransType", ETransType.rent)}
            >
              Tìm thuê
            </button>
          </div>

          <div className="property-filter-drawer-section">
            {!unitMode && (
              <CountRangeFilter
                form={form}
                label="Số tầng"
                nameFrm="FloorFrm"
                nameTo="FloorTo"
              />
            )}
            <CountRangeFilter
              form={form}
              label="Số phòng ngủ"
              nameFrm="BedroomFrm"
              nameTo="BedroomTo"
            />
            <CountRangeFilter
              form={form}
              label="Số phòng tắm, vệ sinh"
              nameFrm="BathroomFrm"
              nameTo="BathroomTo"
            />
          </div>

          <div className="property-filter-drawer-section">
            <div className="property-drawer-form-item">
              <FloatingField label="Hướng nhà" required>
                <Form.Item name="Direction" noStyle>
                  <DirectionSelect
                    mode="multiple"
                    placeholder="Chọn"
                    options={mapMode ? directionOptions : undefined}
                    showAllOption={!mapMode}
                  />
                </Form.Item>
              </FloatingField>
            </div>

            <div className="property-drawer-form-item">
              <FloatingField label="Pháp lý" required={mapMode}>
                <Form.Item name="Legal" noStyle>
                  <LawSelect
                    mode={mapMode ? "multiple" : "single"}
                    placeholder="Chọn"
                    allowClear
                    showAllOption={mapMode}
                    placement={mapMode ? "bottomLeft" : undefined}
                    listHeight={mapMode ? 384 : undefined}
                    classNames={mapMode ? { popup: { root: "map-filter-legal-dropdown" } } : undefined}
                    builtinPlacements={mapMode ? customerDropdownPlacements : undefined}
                  />
                </Form.Item>
              </FloatingField>
            </div>

            {!unitMode && <div className="property-drawer-form-item">
              <FloatingField label="Nội thất" required={mapMode}>
                <Form.Item name="FurnitureIds" noStyle>
                  <FurnitureSelect
                    mode="multiple"
                    placeholder="Chọn"
                    showAllOption={!mapMode}
                    options={mapMode ? mapFurnitureOptions : undefined}
                  />
                </Form.Item>
              </FloatingField>
            </div>}

            <div className="property-drawer-form-item">
              <FloatingField label="Nhận diện khách hàng" required>
                <Form.Item name="CustomerType" noStyle>
                  <CustomerTypeSelect
                    placeholder="Chọn"
                    placement="bottomLeft"
                    listHeight={mapMode ? 240 : 360}
                    classNames={{
                      popup: {
                        root:
                      mapMode
                        ? "map-filter-customer-dropdown"
                        : "property-filter-customer-dropdown",
                      },
                    }}
                    builtinPlacements={
                      mapMode
                        ? customerDropdownPlacements
                        : propertyCustomerDropdownPlacements
                    }
                    options={customerTypeOptions}
                  />
                </Form.Item>
              </FloatingField>
            </div>

            <div className="property-drawer-inline-row">
              <div className="property-drawer-form-item">
                <FloatingField label="Nhân viên" required>
                  <Form.Item name="UserAdminId" noStyle>
                    <UserAdminSelect placeholder="Chọn" />
                  </Form.Item>
                </FloatingField>
              </div>

              <div className="property-filter-more-date">
                <span className="property-filter-more-date-label">
                  Thời gian <i>*</i>
                </span>
                <DateFilter form={form} placeholderText="Chọn" />
              </div>
            </div>
          </div>

          {!unitMode && <div className="property-filter-drawer-section property-filter-drawer-checklist">
            <AuctionCheckbox form={form} />
            <Form.Item
              name="IsMonopoly"
              valuePropName="checked"
              className="property-drawer-form-item property-drawer-checkbox-item"
            >
              <Checkbox>Độc quyền</Checkbox>
            </Form.Item>
          </div>}
        </Flex>
      </LucideModal>
    </Flex>
  );
};
