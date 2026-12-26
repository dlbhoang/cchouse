import { Button, Col, Form, Input, Row, Select } from "antd";
import MobileFilter from "@/lib/components/shared/MobileFilter";
import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

import { AreaFilter } from "@/lib/components/shared/MyFormItem/AreaFilter";
import { DateFilter } from "@/lib/components/shared/MyFormItem/DateFilter";
import { PriceFilter } from "@/lib/components/shared/MyFormItem/PriceFilter";
import { SearchInput } from "@/lib/components/shared/MyFormItem/SearchInput";
import { priceData } from "@/lib/components/shared/MyFormItem/PriceFilter";
import { AddressSelectCustom } from "@/lib/components/shared/MySelect/Address/AddressSelectCustom";
import { TransTypeSelect } from "@/lib/components/shared/MySelect/Property/TransTypeSelect";
import { UserAdminSelect } from "@/lib/components/shared/MySelect/UserAdmin/UserAdminSelect";
import { UserWebsiteTypeSelect } from "@/lib/components/shared/MySelect/userWebsite/type-select";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import { globalHandleFailed } from "@/lib/core/utils/ant-func";
import { convertToNumber } from "@/lib/core/utils/myFormat";
import { ICountItem } from "@/lib/interfaces/base/ICountStatus";
import { IFeedFilter } from "@/lib/interfaces/filter/ISearchOptions";
import { useAdminContext } from "@/lib/stored";
import feedApi from "@/services/api/feed/feedApi";
import { baseFilter } from "../../../../core/configs/appConst";
import FeedStatusTabs from "../statusTabs";

const colStyle = {
  xs: 12,
  lg: 6,
  xl: 4,
};

const hiddenFields = [
  "Status",
  "IsWebsite",
  "pageSize",
  "pageIndex",
  "PriceFrm",
  "PriceTo",
];

type Props = {
  model?: IFeedFilter;
  isWebsite?: boolean;
  showTitle?: boolean;
  showStatusTabs?: boolean;
  hideUserSelect?: boolean;
  statusCounts?: ICountItem[];

  onSubmit: (values: IFeedFilter) => void;
};

const FeedFilter = ({
  model,
  isWebsite,
  showTitle = true,
  showStatusTabs = true,
  statusCounts,
  hideUserSelect,
  onSubmit,
}: Props) => {
  const { smallScreen } = useAdminContext();
  const [form] = Form.useForm<IFeedFilter>();
  const [countStatus, setCountStatus] = useState<ICountItem[]>([]);
  const priceFrm = Form.useWatch("PriceFrm", form);
  const priceTo = Form.useWatch("PriceTo", form);

  useEffect(() => {
    if (model && showStatusTabs && !statusCounts) {
      const fetch = async () => {
        const result = isWebsite
          ? await feedApi.countStatusWebsite(model)
          : await feedApi.countStatus(model);
        setCountStatus(result.data);
      };
      fetch();
    }
  }, [isWebsite, model, showStatusTabs, statusCounts]);

  useEffect(() => {
    if (model) {
      form.setFieldsValue({
        ...model,
        Status: convertToNumber(model.Status),
        TransType: convertToNumber(model.TransType),
        UserAdminId: convertToNumber(model.UserAdminId),
        ProvinceId: convertToNumber(model.ProvinceId),
        DistrictId: convertToNumber(model.DistrictId),
        WardId: convertToNumber(model.WardId),
        StreetId: convertToNumber(model.StreetId),
        PriceFrm: convertToNumber(model.PriceFrm),
        PriceTo: convertToNumber(model.PriceTo),
        AreaFrm: convertToNumber(model.AreaFrm),
        AreaTo: convertToNumber(model.AreaTo),
        LengthFrm: convertToNumber(model.LengthFrm),
        LengthTo: convertToNumber(model.LengthTo),
        WidthFrm: convertToNumber(model.WidthFrm),
        WidthTo: convertToNumber(model.WidthTo),
      });
    }
  }, [form, model]);

  const handleRefresh = () => {
    form.resetFields();
    form.setFieldsValue({
      Search: undefined,
      Status: convertToNumber(model?.Status),
      pageSize: model?.pageSize ?? baseFilter.pageSize,
      pageIndex: 1,
    });
    onSubmit({
      ...baseFilter,
      Search: undefined,
      Status: convertToNumber(model?.Status),
      pageSize: model?.pageSize ?? baseFilter.pageSize,
      pageIndex: 1,
    });
  };

  const mobileForm = (
    <div>
      <div
        style={{
          overflowX: "auto",
          overflowY: "hidden",
          whiteSpace: "nowrap",
        }}
      >
        <Row gutter={12} wrap={false}>
          <Col xs={16} lg={12} xl={8}>
            <Form.Item name="TransType">
              <TransTypeSelect />
            </Form.Item>
          </Col>

          {!hideUserSelect && (
            <Col {...colStyle}>
              <Form.Item name="UserAdminId">
                <UserAdminSelect />
              </Form.Item>
            </Col>
          )}
          <Col {...colStyle}>
            <DateFilter form={form} className="feed-management-date-filter" />
          </Col>
        </Row>
        <Row gutter={12} wrap={false}>
          <Col xs={16} lg={12} xl={8}>
            <Form.Item>
              <AddressSelectCustom
                form={form}
                nameProvince="ProvinceId"
                nameDistrict="DistrictId"
                nameWard="WardId"
                nameStreet="StreetId"
                nameAddressNumber="AddressNumber"
              />
            </Form.Item>
          </Col>
          <Col {...colStyle}>
            <PriceFilter form={form} />
          </Col>
          <Col {...colStyle}>
            <AreaFilter form={form} />
          </Col>
        </Row>
      </div>
      <SearchInput
        form={form}
        placeholder="Tìm mã, tên,..."
        handleRefresh={handleRefresh}
        searchButtonLabel="Tìm kiếm"
      />
    </div>
  );

  const desktopForm = (
    <>
      <Row gutter={12} className="feed-filter-row feed-filter-row-primary">
        <Col xs={12} lg={6} xl={6}>
          <Form.Item name="TransType">
            <TransTypeSelect />
          </Form.Item>
        </Col>
        <Col xs={12} lg={6} xl={6}>
          <DateFilter form={form} className="feed-management-date-filter" />
        </Col>
        <Col xs={24} lg={12} xl={12}>
          <SearchInput
            form={form}
            placeholder="Tìm mã, tên,..."
            handleRefresh={handleRefresh}
            hideRefresh
            searchButtonLabel="Tìm kiếm"
          />
        </Col>
      </Row>
      <Row gutter={12} className="feed-filter-row feed-filter-row-secondary">
        <Col xs={12} lg={6} xl={6}>
          <Form.Item>
            <AddressSelectCustom
              form={form}
              nameProvince="ProvinceId"
              nameDistrict="DistrictId"
              nameWard="WardId"
              nameStreet="StreetId"
              nameAddressNumber="AddressNumber"
            />
          </Form.Item>
        </Col>
        {!hideUserSelect && (
          <Col xs={12} lg={6} xl={5}>
            <Form.Item name="UserAdminId">
              <UserAdminSelect />
            </Form.Item>
          </Col>
        )}
        <Col xs={12} lg={5} xl={5}>
          <PriceFilter form={form} />
        </Col>
        <Col xs={12} lg={5} xl={6}>
          <AreaFilter form={form} />
        </Col>
        <Col xs={12} lg={2} xl={2} className="feed-filter-reset-col">
          <Button
            aria-label="Đặt lại bộ lọc"
            className="feed-filter-reset"
            icon={<RotateCcw size={16} />}
            onClick={handleRefresh}
          />
        </Col>
      </Row>
    </>
  );

  // Bộ lọc của tin khách hàng theo bản vẽ: không lọc theo nhân viên, khu vực, loại giao dịch.
  const websiteForm = (
    <>
      <Row gutter={12} className="feed-filter-row feed-filter-row-primary is-website">
        <Col xs={24} lg={8} xl={6}>
          <DateFilter form={form} className="feed-management-date-filter" />
        </Col>
        <Col xs={24} lg={16} xl={18}>
          <SearchInput
            form={form}
            placeholder="Tìm theo tên, số điện thoại"
            handleRefresh={handleRefresh}
            hideRefresh
            searchButtonLabel="Tìm kiếm"
          />
        </Col>
      </Row>
      <Row gutter={12} className="feed-filter-row feed-filter-row-secondary">
        <Col xs={12} lg={6} xl={6}>
          <Form.Item name="UserWebsiteType">
            <UserWebsiteTypeSelect allowClear placeholder="Nhận diện khách hàng" />
          </Form.Item>
        </Col>
        <Col xs={12} lg={5} xl={5}>
          <Form.Item>
            <Select
              allowClear
              aria-label="Giá (tỷ)"
              placeholder="Giá (tỷ)"
              className="w-full"
              value={priceData.find((x) => x.priceFrom === priceFrm && x.priceTo === priceTo)?.id}
              options={priceData.map((x) => ({ value: x.id, label: `${x.text} tỷ` }))}
              onChange={(id) => {
                const preset = priceData.find((x) => x.id === id);
                form.setFieldsValue({ PriceFrm: preset?.priceFrom, PriceTo: preset?.priceTo });
              }}
            />
          </Form.Item>
        </Col>
        <Col xs={12} lg={6} xl={6}>
          <PriceFilter form={form} unit="Tỷ" />
        </Col>
        <Col xs={12} lg={5} xl={5}>
          <AreaFilter form={form} />
        </Col>
        <Col xs={12} lg={2} xl={2} className="feed-filter-reset-col">
          <Button
            aria-label="Đặt lại bộ lọc"
            className="feed-filter-reset"
            icon={<RotateCcw size={16} />}
            onClick={handleRefresh}
          />
        </Col>
      </Row>
    </>
  );

  return (
    <Form
      name="basic"
      onFinish={onSubmit}
      onFinishFailed={globalHandleFailed(form)}
      autoComplete="off"
      form={form}
      layout="vertical"
    >
      {hiddenFields.map((e) => (
        <Form.Item key={e} name={e} hidden>
          <Input />
        </Form.Item>
      ))}
      <MobileFilter>
      <div className="feed-filter-panel">
        {isWebsite ? websiteForm : smallScreen ? mobileForm : desktopForm}
      </div>
      </MobileFilter>
      {showTitle && (
        <TitlePage title="QUẢN LÝ TIN ĐĂNG" />
      )}
      {showStatusTabs && (
        <FeedStatusTabs
          activeKey={model?.Status?.toString()}
          counts={statusCounts ?? countStatus}
          onChange={(key) => {
            onSubmit({
              ...form.getFieldsValue(true),
              Status: Number(key),
              pageIndex: 1,
            });
          }}
        />
      )}
    </Form>
  );
};

export default FeedFilter;
