import { Button, Col, Form, Input, Row, Tabs, Tooltip } from 'antd';
import MobileFilter from "@/lib/components/shared/MobileFilter";
import { FilterField } from "@/lib/components/shared/MyFormItem/FilterField";
import { Plus, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';

import { AreaFilter } from '@/lib/components/shared/MyFormItem/AreaFilter';
import { DateFilter } from '@/lib/components/shared/MyFormItem/DateFilter';
import { PriceFilter } from '@/lib/components/shared/MyFormItem/PriceFilter';
import { SearchInput } from '@/lib/components/shared/MyFormItem/SearchInput';
import { priceData } from '@/lib/components/shared/MyFormItem/PriceFilter';
import { CustomerTypeSelect } from '@/lib/components/shared/MySelect/Customer/CustomerTypeSelect';
import SelectBase from '@/lib/components/shared/MySelect/base/SelectBase';
import { baseFilter } from '@/lib/core/configs/appConst';
import { AppRoutes } from '@/lib/core/configs/appRoutes';
import { ETransType } from '@/lib/core/enum';
import TitlePage from '@/lib/core/layout/components/TitlePage';
import { globalHandleFailed } from '@/lib/core/utils/ant-func';
import { convertToNumber } from '@/lib/core/utils/myFormat';
import { ICountItem } from '@/lib/interfaces/base/ICountStatus';
import { ICustomerOpts } from '@/lib/interfaces/filter/ISearchOptions';
import customerApi from '@/services/api/customer/customerApi';
import { CUSTOMER_STAGES } from '@/services/api/customer/customerStage';

type Props = {
  model?: ICustomerOpts;
  onSubmit: (values: ICustomerOpts) => void;
  onCreateCustomer: () => void;
  onOpenListings: () => void;
  onOpenMembers: () => void;
  showDesktopCreateButton: boolean;
};

const CustomerFilter = ({
  model,
  onSubmit,
  onCreateCustomer,
  onOpenListings,
  onOpenMembers,
  showDesktopCreateButton,
}: Props) => {
  const [form] = Form.useForm<ICustomerOpts>();
  const [counts, setCounts] = useState<ICountItem[]>([]);
  const _priceFrm = Form.useWatch('PriceFrm', form);
  const _priceTo = Form.useWatch('PriceTo', form);
  const handleRefresh = () => {
    form.resetFields();
    onSubmit({ ...baseFilter, TransType: ETransType.sell });
  };

  useEffect(() => {
    const fetch = async () => {
      const res = await customerApi.countStatus(model);
      setCounts(res.data);
    };
    fetch();
  }, [model]);

  useEffect(() => {
    if (model) {
      form.setFieldsValue({
        ...model,
        search: model.search,
        PriceFrm: convertToNumber(model.PriceFrm),
        PriceTo: convertToNumber(model.PriceTo),
        AreaFrm: convertToNumber(model.AreaFrm),
        AreaTo: convertToNumber(model.AreaTo),
        Stage: convertToNumber(model.Stage),
      });
    }
  }, [form, model]);

  return (
    <>
    <Form
      name="basic"
      initialValues={{
        TransType: ETransType.sell,
      }}
      onFinish={onSubmit}
      onFinishFailed={globalHandleFailed(form)}
      autoComplete="off"
      form={form}
      layout="vertical"
    >
      <Row gutter={[12, 12]}>
        <MobileFilter>
        <Col xs={24} md={8} xl={4}>
          <SelectBase
            value="customer"
            showAllOption={false}
            aria-label="Loại danh sách"
            className="w-full"
            options={[
              { value: 'customer', label: 'Khách hàng' },
              { value: 'member', label: 'Thành viên' },
            ]}
            onChange={(value) => value === 'member' && onOpenMembers()}
          />
        </Col>
        <Col xs={24} md={8} xl={6}>
          <FilterField label="Thời gian">
            <DateFilter form={form} />
          </FilterField>
        </Col>
        <Col xs={24} xl={14}>
          <SearchInput
            form={form}
            placeholder="Tìm theo tên, số điện thoại"
            handleRefresh={handleRefresh}
            hideRefresh
            searchButtonLabel="Tìm kiếm"
          />
        </Col>

        <Col xs={24} md={8} xl={6}>
          <FilterField label="Nhận diện khách hàng">
            <Form.Item name="Type" noStyle>
              <CustomerTypeSelect className="w-full" placeholder="Chọn" />
            </Form.Item>
          </FilterField>
        </Col>
        <Col xs={24} md={8} xl={6}>
          <FilterField label={model?.TransType === ETransType.rent ? 'Giá (triệu)' : 'Giá (tỷ)'}>
            <SelectBase
              value={priceData.find((p) => p.priceFrom === _priceFrm && p.priceTo === _priceTo)?.id}
              allowClear
              showAllOption={false}
              placeholder="Chọn"
              aria-label="Lọc theo mức giá"
              className="w-full"
              options={priceData.map((p) => ({ value: p.id, label: p.text }))}
              onChange={(id) => {
                const preset = priceData.find((p) => p.id === id);
                form.setFieldsValue({ PriceFrm: preset?.priceFrom, PriceTo: preset?.priceTo });
                form.submit();
              }}
            />
          </FilterField>
        </Col>
        <Col xs={24} md={8} xl={6}>
          <FilterField label="Khoảng giá">
            <PriceFilter form={form} showPresets={false} />
          </FilterField>
        </Col>
        <Col xs={24} md={8} xl={5}>
          <FilterField label="Diện tích">
            <AreaFilter form={form} />
          </FilterField>
        </Col>
        <Col xs={24} md={8} xl={6}>
          <FilterField label="Giai đoạn">
            <Form.Item name="Stage" noStyle>
              <SelectBase
                allowClear
                showAllOption={false}
                placeholder="Chọn"
                aria-label="Lọc theo giai đoạn"
                className="w-full"
                options={CUSTOMER_STAGES}
                onChange={() => form.submit()}
              />
            </Form.Item>
          </FilterField>
        </Col>
        <Col xs={24} xl={1} className="flex justify-end">
          <Tooltip title="Đặt lại bộ lọc">
            <Button
              aria-label="Đặt lại bộ lọc"
              icon={<RotateCcw size={16} strokeWidth={1.8} />}
              onClick={handleRefresh}
            />
          </Tooltip>
        </Col>

        </MobileFilter>

        <Col span={24}>
          <div className="flex min-h-10 items-center justify-between gap-3">
            <TitlePage title={`Quản lý ${AppRoutes.customer.name}`} />
            {showDesktopCreateButton && (
              <Button
                type="primary"
                icon={<Plus size={16} strokeWidth={1.8} />}
                onClick={onCreateCustomer}
                style={{ backgroundColor: '#0588f0', borderColor: '#0588f0' }}
              >
                Thêm mới
              </Button>
            )}
          </div>
        </Col>
        <Col span={24}>
          <Form.Item name="PriceFrm" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="PriceTo" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="TransType" hidden>
            <Input />
          </Form.Item>
        </Col>
      </Row>
    </Form>
    <Tabs
      items={[
        {
          key: ETransType.sell.toString(),
          label: `Tìm mua (${counts.find((x) => x.Id === ETransType.sell)?.Count ?? 0})`,
        },
        {
          key: ETransType.rent.toString(),
          label: `Tìm thuê (${counts.find((x) => x.Id === ETransType.rent)?.Count ?? 0})`,
        },
        { key: 'feed', label: 'Tin đăng' },
      ]}
      activeKey={model?.TransType?.toString()}
      onTabClick={(key) => {
        if (key === 'feed') {
          onOpenListings();
          return;
        }
        form.resetFields();
        onSubmit({ ...baseFilter, TransType: Number(key) });
      }}
    />
    </>
  );
};

export default CustomerFilter;
