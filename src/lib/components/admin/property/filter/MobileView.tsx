import { Drawer as LucideDrawer } from "@/lib/components/antd-lucide";
import {Checkbox, Flex, Form, FormInstance, Input, Segmented} from "antd";
import { ListFilterPlus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

import { AdvPropSearch } from "@/lib/components/shared/MyFormItem/AdvPropSearch";
import { AreaFilter } from "@/lib/components/shared/MyFormItem/AreaFilter";
import { AuctionCheckbox } from "@/lib/components/shared/MyFormItem/AuctionCheckbox";
import { CountRangeFilter } from "@/lib/components/shared/MyFormItem/CountRangeFilter";
import { DateFilter } from "@/lib/components/shared/MyFormItem/DateFilter";
import { FloatingField } from "@/lib/components/shared/MyFormItem/FloatingField";
import { PriceFilter } from "@/lib/components/shared/MyFormItem/PriceFilter";
import { AddressSelectCustom } from "@/lib/components/shared/MySelect/Address/AddressSelectCustom";
import { CustomerTypeSelect } from "@/lib/components/shared/MySelect/Customer/CustomerTypeSelect";
import { DirectionSelect } from "@/lib/components/shared/MySelect/DirectionSelect";
import { FurnitureSelect } from "@/lib/components/shared/MySelect/FurnitureSelect";
import { LawSelect } from "@/lib/components/shared/MySelect/Property/LawsSelect";
import { LocationSelectCustom } from "@/lib/components/shared/MySelect/Property/LocationSelectCustom";
import { PropTypeSelect } from "@/lib/components/shared/MySelect/Property/PropTypeSelect";
import { UserAdminSelect } from "@/lib/components/shared/MySelect/UserAdmin/UserAdminSelect";
import { ETransType } from "@/lib/core/enum";
import { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import { additionalFilterSummary, hasAdvancedFilters } from "./activeFilters";
import { HIDDEN_FIELDS } from "./config";
import "./property-filter.css";

type MobileViewProps = {
  form: FormInstance<IPropAdminOpts>;
  model: IPropAdminOpts;
  handleRefresh: () => void;
  mapMode?: boolean;
  unitMode?: boolean;
};

export const MobileView = ({
  form,
  model,
  handleRefresh,
  mapMode = false,
  unitMode = false,
}: MobileViewProps) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const additionalFilters = additionalFilterSummary(model);
  const searchParams = useSearchParams();

  const handleOpenDrawer = () => setIsDrawerOpen(true);
  const handleDrawerClose = () => setIsDrawerOpen(false);

  const handleRefreshWithClose = () => {
    handleRefresh();
    setIsDrawerOpen(false);
  };

  const handleApply = () => {
    form.submit();
    setIsDrawerOpen(false);
  };

  useEffect(() => {
    if (searchParams?.toString() !== "") {
      setIsDrawerOpen(false);
    }
  }, [searchParams]);

  return (
    <>
      <div className="flex gap-1">
        <div className="flex-1">
          <AdvPropSearch
            form={form}
            placeholder={
              mapMode ? "Tìm kiếm bất động sản" : "Tìm mã, tên, địa chỉ..."
            }
            showVoice={!mapMode}
            suggest={!unitMode}
            handleRefresh={handleRefreshWithClose}
          />
        </div>
        <Button
          size={"icon"}
          onClick={handleOpenDrawer}
          type="button"
          variant={"outline"}
          className={`relative w-8 h-8 ${mapMode ? "map-mobile-filter-trigger" : ""} ${mapMode && hasAdvancedFilters(model) ? "is-active" : ""}`}
          aria-expanded={isDrawerOpen}
          aria-haspopup="dialog"
          aria-label={additionalFilters.length ? `Lọc thêm, ${additionalFilters.length} bộ lọc đã chọn` : "Lọc thêm"}
          title={additionalFilters.join('\n') || undefined}
        >
          <ListFilterPlus />
          {additionalFilters.length > 0 && <span className="property-more-count property-more-count-mobile">{additionalFilters.length}</span>}
        </Button>
      </div>

      <LucideDrawer
        title="Bộ lọc"
        placement="bottom"
        onClose={handleDrawerClose}
        open={isDrawerOpen}
        height="calc(90*var(--app-vh))"
        className={`property-filter-mobile-drawer ${mapMode ? "property-filter-map-mobile-drawer" : ""}`}
        footer={
          <Flex gap={12}>
            <Button
              type="button"
              variant="outline"
              className="min-w-0 flex-1"
              onClick={handleRefreshWithClose}
            >
              Đặt lại
            </Button>
            <Button
              type="button"
              className="min-w-0 flex-1"
              onClick={handleApply}
            >
              Áp dụng
            </Button>
          </Flex>
        }
      >
        {HIDDEN_FIELDS.filter((e) => e !== "TransType").map((e) => (
          <Form.Item key={e} name={e} hidden>
            <Input />
          </Form.Item>
        ))}

        <Flex vertical gap={20}>
          <Form.Item name="TransType" noStyle>
            <Segmented
              block
              className="property-transtype-segmented"
              options={[
                {
                  label: mapMode ? "Mua bán" : "Tìm mua",
                  value: ETransType.sell,
                },
                {
                  label: mapMode ? "Cho thuê" : "Tìm thuê",
                  value: ETransType.rent,
                },
              ]}
              value={model?.TransType || ETransType.sell}
              onChange={(val) => form.setFieldValue("TransType", val)}
            />
          </Form.Item>

          {mapMode && (
            <div className="property-filter-map-mobile">
              <AddressSelectCustom
                form={form}
                nameProvince="ProvinceId"
                nameDistrict="DistrictId"
                nameWard="WardId"
                nameStreet="StreetId"
                nameAddressNumber="AddressNumber"
                mapMode
              />
              <LocationSelectCustom
                form={form}
                locationName="Location"
                locationFeatureName="LocationFeature"
                mapMode
              />
              <PriceFilter form={form} />
              <FloatingField label="Diện tích">
                <AreaFilter form={form} mapMode placeholder="Chọn" />
              </FloatingField>
              <FloatingField label="Loại BĐS">
                <Form.Item name="PropTypeIds" noStyle>
                  <PropTypeSelect mode="multiple" placeholder="Chọn" />
                </Form.Item>
              </FloatingField>
            </div>
          )}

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

          <div className="property-field-item">
            <FloatingField label="Hướng nhà" required>
              <Form.Item name="Direction" noStyle>
                <DirectionSelect mode="multiple" placeholder="Chọn" />
              </Form.Item>
            </FloatingField>
          </div>

          <div className="property-field-item">
            <FloatingField label="Pháp lý">
              <Form.Item name="Legal" noStyle>
                <LawSelect placeholder="Chọn" allowClear />
              </Form.Item>
            </FloatingField>
          </div>

          {!unitMode && <div className="property-field-item">
            <FloatingField label="Nội thất">
              <Form.Item name="FurnitureIds" noStyle>
                <FurnitureSelect mode="multiple" placeholder="Chọn" />
              </Form.Item>
            </FloatingField>
          </div>}

          <div className="property-field-item">
            <FloatingField label="Nhận diện khách hàng" required>
              <Form.Item name="CustomerType" noStyle>
                <CustomerTypeSelect placeholder="Chọn" />
              </Form.Item>
            </FloatingField>
          </div>

          <Flex gap={12}>
            <div className="property-field-item" style={{ flex: 1 }}>
              <FloatingField label="Nhân viên" required>
                <Form.Item name="UserAdminId" noStyle>
                  <UserAdminSelect placeholder="Chọn" />
                </Form.Item>
              </FloatingField>
            </div>
            <div style={{ flex: 1 }}>
              <FloatingField label="Thời gian" required>
                <DateFilter form={form} />
              </FloatingField>
            </div>
          </Flex>

          {!unitMode && <Flex gap={24}>
            <AuctionCheckbox form={form} />
            <Form.Item name="IsMonopoly" valuePropName="checked" noStyle>
              <Checkbox>Độc quyền</Checkbox>
            </Form.Item>
          </Flex>}
        </Flex>
      </LucideDrawer>
    </>
  );
};
