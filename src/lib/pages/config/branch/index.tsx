"use client";
import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import { Button, Card, Col, Form, Input, message, Row, Select } from "antd";
import { ChevronDown, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import BranchForm from "@/lib/components/admin/branch/form";
import { BranchTable } from "@/lib/components/admin/branch/table";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import branchApi from "@/services/api/branch/branchApi";
import type {
  IBranchSearchOptions,
  IBranchFormValues,
  IBranchRequest,
  IBranchResponse,
} from "@/services/api/branch/IBranch";
import "./branch-admin.css";

const BranchPage = () => {
  const [form] = Form.useForm<IBranchFormValues>();
  const [openCreateModal, setOpenCreateModal] = useState<boolean>(false);
  const [selectedData, setSelectedData] = useState<IBranchResponse>();
  const [searchText, setSearchText] = useState("");
  const [searchOptions, setSearchOptions] = useState<IBranchSearchOptions>({
    pageIndex: 1,
    pageSize: 10,
  });

  const { data, mutate } = branchApi.useGet(searchOptions);
  const {
    data: filterOptionsResponse,
    error: filterOptionsError,
  } = branchApi.useFilterOptions();
  const filterOptions = filterOptionsResponse?.data;

  useEffect(() => {
    if (filterOptionsError) {
      message.error("Không thể tải dữ liệu bộ lọc chi nhánh.");
    }
  }, [filterOptionsError]);

  const updateSearchOptions = (patch: Partial<IBranchSearchOptions>) => {
    setSearchOptions((current) => ({ ...current, ...patch, pageIndex: 1 }));
  };

  useEffect(() => {
    if (!selectedData) return;
    form.setFieldsValue({
      Id: selectedData.Id,
      Code: selectedData.Code,
      Name: selectedData.Name,
      ProvinceId: selectedData.Address.ProvinceId,
      DistrictId: selectedData.Address.DistrictId,
      WardId: selectedData.Address.WardId,
      StreetId: selectedData.Address.StreetId,
      AddressNumber: selectedData.Address.AddressNumber,
      ContactName: selectedData.Contact?.Name ?? "",
      ContactPhone: selectedData.Contact?.Phone ?? "",
      ContactEmail: selectedData.Contact?.Email ?? "",
      ContactPosition: selectedData.ContactPosition ?? "",
    });
  }, [form, selectedData]);

  useEffect(() => {
    if (data !== undefined) {
      mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchOptions]);

  const [confirmLoading, setConfirmLoading] = useState(false);

  const handleSubmit = async (item: IBranchFormValues) => {
    try {
      setConfirmLoading(true);
      const request: IBranchRequest = {
        Id: item.Id,
        Code: item.Code,
        Name: item.Name,
        Address: {
          DistrictId: item.DistrictId,
          WardId: item.WardId,
          StreetId: item.StreetId,
          AddressNumber: item.AddressNumber,
        },
        Contact: {
          Name: item.ContactName,
          Phone: item.ContactPhone,
          Email: item.ContactEmail ?? "",
        },
        ContactPosition: item.ContactPosition?.trim() ?? "",
      };
      if (item.Id) {
        await branchApi.update(request);
      } else {
        await branchApi.add(request);
      }
      setOpenCreateModal(false);
    } finally {
      mutate();
      setConfirmLoading(false);
    }
  };

  return (
    <>
      <Card className="branch-admin-page">
        <Row gutter={[12, 12]}>
          <Col span={24}>
            <div className="branch-filter-panel">
              <div className="branch-filter-grid">
                <label className="branch-filter-field">
                  <span className="branch-filter-label">
                    Tìm mã, tên <span>*</span>
                  </span>
                  <Input
                    aria-label="Tìm mã, tên"
                    placeholder="Nhập mã, tên"
                    allowClear
                    suffix={<ChevronDown size={16} />}
                    value={searchText}
                    onChange={(event) => {
                      const value = event.target.value;
                      setSearchText(value);
                      if (!value && searchOptions.search) {
                        updateSearchOptions({ search: "" });
                      }
                    }}
                    onPressEnter={(event) => {
                      updateSearchOptions({
                        search: event.currentTarget.value,
                      });
                    }}
                  />
                </label>
                <label className="branch-filter-field">
                  <span className="branch-filter-label">
                    Chi nhánh <span>*</span>
                  </span>
                  <Select
                    aria-label="Chi nhánh"
                    className="branch-filter-select"
                    placeholder="Nhập"
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    loading={!filterOptions && !filterOptionsError}
                    value={searchOptions.BranchId}
                    options={filterOptions?.Branches.map((branch) => ({
                      label: branch.Name,
                      value: branch.Id,
                    }))}
                    onChange={(value: number | undefined) => {
                      updateSearchOptions({ BranchId: value });
                    }}
                  />
                </label>
                <label className="branch-filter-field">
                  <span className="branch-filter-label">
                    Người phụ trách <span>*</span>
                  </span>
                  <Select
                    aria-label="Người phụ trách"
                    className="branch-filter-select"
                    placeholder="Nhập"
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    loading={!filterOptions && !filterOptionsError}
                    value={searchOptions.ContactName}
                    options={filterOptions?.Contacts.map((name) => ({
                      label: name,
                      value: name,
                    }))}
                    onChange={(value: string | undefined) => {
                      updateSearchOptions({ ContactName: value });
                    }}
                  />
                </label>
                <label className="branch-filter-field">
                  <span className="branch-filter-label">
                    Chức vụ <span>*</span>
                  </span>
                  <Select
                    aria-label="Chức vụ"
                    className="branch-filter-select"
                    placeholder="Nhập"
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    loading={!filterOptions && !filterOptionsError}
                    value={searchOptions.ContactPosition}
                    options={filterOptions?.Positions.map((position) => ({
                      label: position,
                      value: position,
                    }))}
                    onChange={(value: string | undefined) => {
                      updateSearchOptions({ ContactPosition: value });
                    }}
                  />
                </label>
              </div>
            </div>
          </Col>
          <Col span={24}>
            <div className="branch-admin-toolbar">
              <TitlePage title={AppRoutes.branch.name} />
              <Button
                type="primary"
                icon={<Plus size={16} />}
                onClick={() => {
                  form.resetFields();
                  setSelectedData(undefined);
                  setOpenCreateModal(true);
                }}
              >
                Thêm mới
              </Button>
            </div>
            <BranchTable
              onEdit={(item) => {
                setSelectedData(item);
                setOpenCreateModal(true);
              }}
              onPageIndexChange={(pageIndex, pageSize) => {
                setSearchOptions({ ...searchOptions, pageIndex, pageSize });
              }}
              searchOptions={searchOptions}
            />
          </Col>
        </Row>
      </Card>

      <LucideModal
        className="branch-admin-modal"
        title={selectedData ? "CẬP NHẬT CHI NHÁNH" : "THÊM CHI NHÁNH"}
        maskClosable={false}
        open={openCreateModal}
        width={768}
        onCancel={() => {
          form.resetFields();
          setOpenCreateModal(false);
        }}
        footer={
          <Button
            type="primary"
            loading={confirmLoading}
            onClick={() => form.submit()}
          >
            Lưu thông tin
          </Button>
        }
      >
        <BranchForm
          form={form}
          isEditing={Boolean(selectedData)}
          onSubmit={handleSubmit}
        />
      </LucideModal>
    </>
  );
};

export default BranchPage;
