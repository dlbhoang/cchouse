import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import {Button, Col, Form, Row} from 'antd';
import { forwardRef, useImperativeHandle, useMemo, useState } from 'react';
import FloatBtn from '@/lib/components/shared/FloatBtn';
import TableBase from '@/lib/components/shared/TableBase';
import { ETransType } from '@/lib/core/enum';
import { ICustomerOpts } from '@/lib/interfaces/filter/ISearchOptions';
import AddEditCustomer from '@/lib/pages/customer/addEdit';
import { useAdminContext } from '@/lib/stored';
import customerApi from '@/services/api/customer/customerApi';
import {
  ICustomerRequest,
  ICustomerResponse,
} from '@/services/api/customer/ICustomer';
import CareDrawer from '../careDrawer';
import RecProps from '../recProps';

import columns from './columns';

type Props = {
  searchOptions: ICustomerOpts;
  onPageIndexChange: (pageIndex: number, pageSize: number) => void;
};

export type CustomerTableHandle = {
  createCustomer: () => void;
};

export const CustomerTable = forwardRef<CustomerTableHandle, Props>(
  ({ searchOptions, onPageIndexChange }, ref) => {
  const { smallScreen } = useAdminContext();
  const { data, isValidating, mutate } = customerApi.useGet(searchOptions);
  const [form] = Form.useForm<ICustomerRequest>();

  const [open, setOpen] = useState(false);
  const [select, setSelect] = useState(0);

  const [openModal, setOpenModal] = useState(false);
  const [dataTransType, setDataTransType] = useState<ETransType>(
    ETransType.sell
  );
  const [selectedData, setSeletedData] = useState<ICustomerResponse>();
  const [careCustomer, setCareCustomer] = useState<ICustomerResponse>();

  // Người chỉ được xem thì không lưu được; backend cũng chặn.
  const canEdit = select === 0 || !!data?.data?.find((c) => c.Id === select)?.CanCare;

  const handleCancel = () => {
    setOpen(false);
    setSelect(0);
  };

  useImperativeHandle(ref, () => ({
    createCustomer: () => {
      form.resetFields();
      setSelect(0);
      setOpen(true);
    },
  }), [form]);

  const cols = useMemo(() => {
    return columns({
      reqType:
        Number(searchOptions.TransType) === ETransType.sell
          ? 'BuyingRequirement'
          : 'RentingRequirement',
      handlSelect: (id) => {
        setSelect(id);
        setOpen(true);
      },
      openCare: setCareCustomer,
      openRecommend: (item: ICustomerResponse, transType: ETransType) => {
        setOpenModal(true);
        setSeletedData(item);
        setDataTransType(transType);
      },
    });
  }, [searchOptions.TransType]);

  return (
    <Row gutter={12}>
      <Col xs={24}>
        <TableBase
          mobileCards
          loading={isValidating}
          cols={cols}
          data={data?.data ?? []}
          total={data?.totalRow ?? 0}
          searchOptions={searchOptions}
          onPageIndexChange={onPageIndexChange}
        />
      </Col>

      <LucideModal
        className="customer-create-modal"
        title={
          select > 0
            ? canEdit ? 'CHỈNH SỬA' : 'CHI TIẾT (CHỈ XEM)'
            : 'THÊM KHÁCH HÀNG'
        }
        open={open}
        onCancel={handleCancel}
        width={smallScreen ? 'calc(var(--app-vw100) - 24px)' : 768}
        style={{ top: smallScreen ? 24 : 178 }}
        footer={[
          <Button key="close" onClick={handleCancel}>
            Đóng
          </Button>,
          <Button
            key="submit"
            type="primary"
            disabled={!canEdit}
            onClick={() => {
              form.submit();
            }}
          >
            {select > 0 ? 'Cập nhật' : 'Thêm'}
          </Button>,
        ]}
      >
        <AddEditCustomer
          form={form}
          id={select}
          handleClose={() => setOpen(false)}
          onSaved={mutate}
        />
      </LucideModal>
      <FloatBtn
        showAddButton={smallScreen}
        onClick={() => {
          form.resetFields();
          setSelect(0);
          setOpen(true);
        }}
      />
      {careCustomer && (
        <CareDrawer
          key={careCustomer.Id}
          customer={careCustomer}
          onClose={() => setCareCustomer(undefined)}
          onStageChanged={mutate}
        />
      )}
      {selectedData && (
        <RecProps
          isModalOpen={openModal}
          handleCancel={() => setOpenModal(false)}
          model={selectedData}
          transType={dataTransType}
        />
      )}
    </Row>
  );
  }
);
CustomerTable.displayName = 'CustomerTable';
