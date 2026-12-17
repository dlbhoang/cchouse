"use client";

import {
  ArrowLeft,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  UserRound,
} from "lucide-react";
import {
  Button,
  Alert,
  Empty,
  Form,
  Input,
  Select,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useMemo, useState } from "react";
import PermissionConfigs from "@/lib/components/admin/role/permission";
import { NotiBase } from "@/lib/components/shared/NotiBase";
import type {
  IRolePermissionDefinition,
  IRoleRequest,
  IRoleResponse,
} from "@/lib/interfaces/IRole";
import type { ISearchOptions } from "@/lib/interfaces/filter/ISearchOptions";
import CheckPermission from "@/services/auth/common";
import departmentApi from "@/services/api/departmentApi";
import roleApi from "@/services/api/roleApi";
import { requiredMarkAfter } from "./requiredMark";
import "./role.css";

type ViewMode = "list" | "detail" | "create" | "edit";

const pageSizeOptions = [10, 20, 50];
const emptyRoles: IRoleResponse[] = [];

const getApiErrorMessage = (error: unknown) => {
  if (typeof error !== "object" || error === null) {
    return "Không thể hoàn tất thao tác chức vụ.";
  }

  const record = error as Record<string, unknown>;
  const data = record.data as Record<string, unknown> | undefined;
  const response = record.response as
    | { data?: Record<string, unknown> }
    | undefined;
  const message = data?.message ?? response?.data?.message ?? record.message;

  return typeof message === "string" && message.trim()
    ? message
    : "Không thể hoàn tất thao tác chức vụ.";
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("vi-VN");
};

const permissionKeysForRole = (
  role: IRoleResponse,
  catalog: IRolePermissionDefinition[],
) => {
  if (role.UsesGranularPermissions) return role.PermissionKeys ?? [];

  return catalog
    .filter((permission) =>
      CheckPermission(role.Permission, permission.ModuleValue),
    )
    .map((permission) => permission.Key);
};

const RolePage = () => {
  const [form] = Form.useForm<IRoleRequest>();
  const [mode, setMode] = useState<ViewMode>("list");
  const [activeRole, setActiveRole] = useState<IRoleResponse | null>(null);
  const [permissionKeys, setPermissionKeys] = useState<string[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [savingStatusId, setSavingStatusId] = useState<number | null>(null);

  const searchOptions = useMemo(
    () =>
      ({
        pageIndex: 1,
        pageSize: 1000,
        search: searchTerm,
      }) as ISearchOptions,
    [searchTerm],
  );
  const {
    data: roleResult,
    error: roleError,
    isLoading: isRolesLoading,
    mutate,
  } = roleApi.useList(searchOptions);
  const {
    data: permissionCatalog,
    error: permissionCatalogError,
    isLoading: isPermissionsLoading,
    mutate: mutatePermissionCatalog,
  } = roleApi.usePermissionCatalog();
  const {
    data: departmentResult,
    error: departmentError,
    isLoading: isDepartmentsLoading,
    mutate: mutateDepartments,
  } = departmentApi.useGet("", true, 1, 1000);

  const roles = roleResult?.data ?? emptyRoles;
  const total = roleResult?.total ?? 0;
  const catalog = permissionCatalog ?? [];
  const departments = departmentResult?.data ?? [];
  const visibleRoles = roles.slice((pageIndex - 1) * pageSize, pageIndex * pageSize);
  const moduleCount = useMemo(
    () => new Set(catalog.map((permission) => permission.ModuleName)).size,
    [catalog],
  );
  const selectedModuleCount = useMemo(() => {
    const selected = new Set(permissionKeys);
    return new Set(
      catalog
        .filter((permission) => selected.has(permission.Key))
        .map((permission) => permission.ModuleName),
    ).size;
  }, [catalog, permissionKeys]);

  const rolesByDepartment = useMemo(() => {
    const groups = new Map<string, IRoleResponse[]>();
    roles.forEach((role) => {
      const departmentName = role.DepartmentName || "Chưa phân loại";
      const group = groups.get(departmentName) ?? [];
      group.push(role);
      groups.set(departmentName, group);
    });
    return [...groups.entries()];
  }, [roles]);

  const visibleSidebarGroups = rolesByDepartment
    .map(([departmentName, groupRoles]) => [
      departmentName,
      groupRoles.filter((role) => {
        const search = sidebarSearch.trim().toLocaleLowerCase("vi-VN");
        return (
          !search ||
          role.Name.toLocaleLowerCase("vi-VN").includes(search) ||
          role.Code.toLocaleLowerCase("vi-VN").includes(search)
        );
      }),
    ] as const)
    .filter(([, groupRoles]) => groupRoles.length > 0);

  const openDetail = (role: IRoleResponse) => {
    setActiveRole(role);
    setPermissionKeys(permissionKeysForRole(role, catalog));
    setMode("detail");
  };

  const openCreate = () => {
    setActiveRole(null);
    setPermissionKeys([]);
    form.resetFields();
    form.setFieldsValue({ IsActive: true });
    setMode("create");
  };

  const openEdit = (role: IRoleResponse) => {
    setActiveRole(role);
    form.resetFields();
    form.setFieldsValue({
      Name: role.Name,
      DepartmentId: role.DepartmentId,
      Description: role.Description ?? "",
      IsActive: role.IsActive,
    });
    setPermissionKeys(permissionKeysForRole(role, catalog));
    setMode("edit");
  };

  const cancelForm = () => {
    setPermissionKeys(
      mode === "edit" && activeRole
        ? permissionKeysForRole(activeRole, catalog)
        : [],
    );
    form.resetFields();
    setMode(mode === "edit" ? "detail" : "list");
  };

  const submitRole = async (values: IRoleRequest) => {
    const request: IRoleRequest = {
      Name: values.Name.trim(),
      DepartmentId: values.DepartmentId,
      Description: values.Description?.trim() ?? "",
      IsActive: activeRole?.IsActive ?? true,
      PermissionKeys: permissionKeys,
    };

    try {
      if (mode === "edit" && activeRole) {
        await roleApi.update({ ...request, Id: activeRole.Id });
      } else {
        await roleApi.add(request);
      }
      await mutate();
      setMode("list");
      setActiveRole(null);
      form.resetFields();
    } catch (error) {
      NotiBase("error", getApiErrorMessage(error));
    }
  };

  const updateStatus = async (role: IRoleResponse, isActive: boolean) => {
    setSavingStatusId(role.Id);
    try {
      await roleApi.update({
        ...role,
        IsActive: isActive,
        PermissionKeys: permissionKeysForRole(role, catalog),
      });
      await mutate();
    } catch (error) {
      NotiBase("error", getApiErrorMessage(error));
    } finally {
      setSavingStatusId(null);
    }
  };

  const applySearch = () => {
    setPageIndex(1);
    setSearchTerm(searchValue.trim());
  };

  const columns: ColumnsType<IRoleResponse> = [
    { title: "Mã", dataIndex: "Code", width: 120 },
    {
      title: "Tên chức vụ",
      dataIndex: "Name",
      width: 200,
      render: (name: string, role) => (
        <button
          type="button"
          className="border-0 bg-transparent p-0 text-left font-medium text-[#171717] hover:text-[#0688f0]"
          onClick={() => openDetail(role)}
        >
          {name}
        </button>
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "Description",
      ellipsis: true,
      render: (description?: string) => description || "—",
    },
    {
      title: "Phòng ban",
      dataIndex: "DepartmentName",
      width: 180,
      render: (name?: string | null) => name || "—",
    },
    {
      title: "Số lượng người dùng",
      dataIndex: "NumberOfUsers",
      align: "center",
      width: 120,
    },
    {
      title: "Cập nhật cuối",
      width: 120,
      align: "center",
      render: (_, role) => formatDate(role.UpdatedDate ?? role.CreatedDate),
    },
    {
      title: "Tình trạng",
      dataIndex: "IsActive",
      width: 130,
      align: "center",
      render: (isActive: boolean, role) => (
        <Switch
          checked={isActive}
          loading={savingStatusId === role.Id}
          aria-label={`${isActive ? "Tạm ngừng" : "Kích hoạt"} chức vụ ${role.Name}`}
          onChange={(checked) => void updateStatus(role, checked)}
        />
      ),
    },
    {
      title: "Thao tác",
      width: 130,
      align: "center",
      render: (_, role) => (
        <Button
          type="text"
          size="small"
          className="role-action-button"
          aria-label={`Chỉnh sửa chức vụ ${role.Name}`}
          icon={<Pencil className="size-4" />}
          onClick={() => openEdit(role)}
        />
      ),
    },
  ];

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const isFormMode = mode === "create" || mode === "edit";
  const currentTitle =
    mode === "detail"
      ? "Xem chi tiết"
      : mode === "edit"
        ? "Chỉnh sửa chức vụ"
        : "Thêm mới chức vụ";

  return (
    <div className="role-page min-h-[calc(var(--app-vh100)-78px)] bg-[#f7f8fa] px-2 py-5 text-[#171717]">
      {mode === "list" ? (
        <div className="role-list-card rounded-none bg-white p-0">
          <div className="role-filter-panel mb-5 flex flex-wrap items-center gap-2 rounded-lg border border-[#fafafa] px-4 py-4 shadow-[0_0_2px_#0000001a]">
            <Input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              onPressEnter={applySearch}
              prefix={<Search className="size-4 text-[#737373]" />}
              placeholder="Tìm kiếm chức vụ"
              aria-label="Tìm kiếm chức vụ"
              className="h-10 w-full sm:max-w-[350px]"
              allowClear
            />
            <div className="ml-auto flex items-center gap-2">
              <Button
                type="primary"
                icon={<Search className="size-4" />}
                onClick={applySearch}
                className="h-10 rounded-[10px] text-base"
              >
                Tìm kiếm
              </Button>
              <Button
                aria-label="Xóa tìm kiếm"
                icon={<RotateCcw className="size-4" />}
                className="role-reset-button h-10 w-10 rounded-[10px]"
                onClick={() => {
                  setSearchValue("");
                  setSearchTerm("");
                  setPageIndex(1);
                }}
              />
            </div>
          </div>

          <div className="mb-[19px] flex flex-wrap items-center justify-between gap-3">
            <h1 className="m-0 text-2xl font-bold">CHỨC VỤ &amp; QUYỀN</h1>
            <Button
              type="primary"
              icon={<Plus className="size-4" />}
              onClick={openCreate}
              className="h-10 rounded-[10px] px-4 text-base"
            >
              Thêm chức vụ
            </Button>
          </div>

          {roleError ? (
            <Alert
              type="error"
              showIcon
              message="Không thể tải danh sách chức vụ"
              description={getApiErrorMessage(roleError)}
              action={
                <Button size="small" onClick={() => void mutate()}>
                  Thử lại
                </Button>
              }
            />
          ) : (
            <Table<IRoleResponse>
              className="role-table"
              rowKey="Id"
              columns={columns}
              dataSource={visibleRoles}
              onRow={(role) => ({
                onClick: (event) => {
                  // The switch and buttons in the row keep their own action.
                  if (!(event.target as HTMLElement).closest("button")) openDetail(role);
                },
                className: "cursor-pointer",
              })}
              loading={isRolesLoading}
              pagination={false}
              size="small"
              scroll={{ x: 1100 }}
              locale={{ emptyText: <Empty description="Không có chức vụ phù hợp" /> }}
            />
          )}

          {!roleError && (
            <div className="role-pagination flex flex-wrap items-center gap-3 border-t border-[#e5e5e5] py-3 text-sm">
            <span className="mr-auto text-[#737373]">
              0 trên {total} hàng được chọn.
            </span>
            <span>Hàng trên trang</span>
            <Select
              aria-label="Số hàng trên trang"
              value={pageSize}
              options={pageSizeOptions.map((size) => ({
                value: size,
                label: String(size),
              }))}
              className="w-20"
              onChange={(size: number) => {
                setPageSize(size);
                setPageIndex(1);
              }}
            />
            <span>
              Trang {Math.min(pageIndex, pageCount)} trong {pageCount}
            </span>
            <Space size={4}>
              <Button
                size="small"
                className="role-pagination-button"
                aria-label="Trang đầu"
                icon={<ChevronFirst className="size-4" />}
                disabled={pageIndex === 1}
                onClick={() => setPageIndex(1)}
              />
              <Button
                size="small"
                className="role-pagination-button"
                aria-label="Trang trước"
                icon={<ChevronLeft className="size-4" />}
                disabled={pageIndex === 1}
                onClick={() => setPageIndex((page) => Math.max(1, page - 1))}
              />
              <Button
                size="small"
                className="role-pagination-button"
                aria-label="Trang sau"
                icon={<ChevronRight className="size-4" />}
                disabled={pageIndex >= pageCount}
                onClick={() =>
                  setPageIndex((page) => Math.min(pageCount, page + 1))
                }
              />
              <Button
                size="small"
                className="role-pagination-button"
                aria-label="Trang cuối"
                icon={<ChevronLast className="size-4" />}
                disabled={pageIndex >= pageCount}
                onClick={() => setPageIndex(pageCount)}
              />
            </Space>
            </div>
          )}
        </div>
      ) : (
        <div className="mx-auto max-w-[1324px]">
          <div className="mb-3 px-1">
            <div className="mb-1 text-sm text-[#737373]">
              Chức vụ &amp; Quyền <span className="px-2">/</span> {currentTitle}
            </div>
            <button
              type="button"
              className="flex items-center gap-2 border-0 bg-transparent p-0 text-2xl font-semibold"
              onClick={cancelForm}
            >
              <ArrowLeft className="size-5" />
              {currentTitle}
            </button>
          </div>

          {mode === "detail" && activeRole ? (
            <div className="rounded-xl bg-white p-4">
              <div className="grid gap-6 rounded-xl border border-[#e5e5e5] p-4 xl:grid-cols-[284px_minmax(0,1fr)]">
                <aside className="min-w-0 border-b border-[#e5e5e5] pb-4 xl:border-b-0 xl:border-r xl:pb-0 xl:pr-4">
                  <div className="mb-4 border-b border-[#e5e5e5] pb-4">
                    <h2 className="m-0 border-l-4 border-[#0688f0] py-1 pl-3 text-base font-semibold">
                      Chức vụ
                    </h2>
                  </div>
                  <Input
                    value={sidebarSearch}
                    onChange={(event) => setSidebarSearch(event.target.value)}
                    prefix={<Search className="size-4 text-[#737373]" />}
                    placeholder="Tìm kiếm chức vụ"
                    aria-label="Tìm kiếm trong chức vụ"
                    className="mb-4"
                    allowClear
                  />
                  <div className="max-h-[660px] space-y-4 overflow-auto pr-1">
                    {visibleSidebarGroups.map(([departmentName, groupRoles]) => (
                      <section key={departmentName}>
                        <h3 className="mb-2 px-2 text-xs font-medium uppercase text-[#737373]">
                          {departmentName}
                        </h3>
                        <div className="space-y-1">
                          {groupRoles.map((role) => (
                            <button
                              key={role.Id}
                              type="button"
                              className={`w-full rounded-md border px-3 py-2 text-left ${
                                role.Id === activeRole.Id
                                  ? "border-[#60a5fa] bg-[#eff6ff] text-[#0688f0]"
                                  : "border-transparent hover:bg-[#f5f5f5]"
                              }`}
                              onClick={() => openDetail(role)}
                            >
                              <span className="block font-medium">{role.Name}</span>
                              <span className="mt-1 flex items-center justify-between gap-2 text-xs text-[#737373]">
                                <span className="min-w-0 truncate">
                                  {role.Code} · {role.Description || role.DepartmentName || "Chưa phân loại"}
                                </span>
                                <span className="inline-flex shrink-0 items-center gap-1">
                                  <UserRound className="size-3" aria-hidden="true" />
                                  {role.NumberOfUsers}
                                </span>
                              </span>
                            </button>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                </aside>

                <section className="min-w-0">
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[#e5e5e5] pb-3">
                    <div className="border-l-4 border-[#0688f0] pl-3">
                      <h2 className="m-0 inline align-middle text-xl font-bold">{activeRole.Name}</h2>
                      <Tag color="blue" className="!ml-3 align-middle">
                        {activeRole.Code}
                      </Tag>
                      <p className="mb-0 mt-2 text-sm text-[#737373]">
                        {activeRole.DepartmentName || "Chưa phân loại"}
                        {activeRole.Description ? ` · ${activeRole.Description}` : ""}
                        {` · ${activeRole.NumberOfUsers} người dùng`}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {!permissionCatalogError && !isPermissionsLoading && (
                        <>
                          <Tag className="rounded-lg border-[#dbe3ee] bg-[#f1f5f9] px-3 py-2">
                            <span className="block">Quyền được cấp:</span>{permissionKeys.length} / {catalog.length}
                          </Tag>
                          <Tag className="rounded-lg border-[#dbe3ee] bg-[#f1f5f9] px-3 py-2">
                            <span className="block">Module:</span>{selectedModuleCount} / {moduleCount}
                          </Tag>
                        </>
                      )}
                    </div>
                  </div>

                  {permissionCatalogError ? (
                    <Alert
                      type="error"
                      showIcon
                      message="Không thể tải danh sách quyền"
                      description={getApiErrorMessage(permissionCatalogError)}
                      action={
                        <Button
                          size="small"
                          onClick={() => void mutatePermissionCatalog()}
                        >
                          Thử lại
                        </Button>
                      }
                    />
                  ) : isPermissionsLoading ? (
                    <div className="flex min-h-64 items-center justify-center">
                      <Spin />
                    </div>
                  ) : (
                    <PermissionConfigs
                      permissions={catalog}
                      value={permissionKeys}
                      onChange={setPermissionKeys}
                      readOnly
                    />
                  )}
                </section>
              </div>

              <div className="mt-4 flex justify-end border-t border-[#e5e5e5] pt-4">
                <Button type="primary" ghost onClick={() => activeRole && openEdit(activeRole)}>
                  Chỉnh sửa
                </Button>
              </div>
            </div>
          ) : isFormMode ? (
            <div className="rounded-xl bg-white p-4">
              <Form<IRoleRequest>
                form={form}
                layout="vertical"
                requiredMark={requiredMarkAfter}
                className="role-form"
                onFinish={submitRole}
                onFinishFailed={() => NotiBase("error", "Vui lòng kiểm tra thông tin chức vụ.")}
              >
                {departmentError && (
                  <Alert
                    className="mb-3"
                    type="error"
                    showIcon
                    message="Không thể tải danh sách phòng ban"
                    description={getApiErrorMessage(departmentError)}
                    action={
                      <Button size="small" onClick={() => void mutateDepartments()}>
                        Thử lại
                      </Button>
                    }
                  />
                )}
                {permissionCatalogError && (
                  <Alert
                    className="mb-3"
                    type="error"
                    showIcon
                    message="Không thể tải danh sách quyền"
                    description={getApiErrorMessage(permissionCatalogError)}
                    action={
                      <Button
                        size="small"
                        onClick={() => void mutatePermissionCatalog()}
                      >
                        Thử lại
                      </Button>
                    }
                  />
                )}
                <div className="grid gap-3 md:grid-cols-[minmax(220px,325px)_minmax(220px,325px)_minmax(280px,1fr)]">
                  <Form.Item
                    label="Phòng ban"
                    name="DepartmentId"
                    rules={
                      mode === "create"
                        ? [{ required: true, message: "Vui lòng chọn phòng ban." }]
                        : []
                    }
                  >
                    <Select
                      showSearch
                      optionFilterProp="label"
                      loading={isDepartmentsLoading}
                      placeholder="Chọn"
                      options={departments.map((department) => ({
                        value: department.Id,
                        label: department.Name,
                      }))}
                    />
                  </Form.Item>
                  <Form.Item
                    label="Tên chức vụ"
                    name="Name"
                    rules={[
                      { required: true, message: "Vui lòng nhập tên chức vụ." },
                      { max: 100, message: "Tên chức vụ tối đa 100 ký tự." },
                    ]}
                  >
                    <Input placeholder="Nhập" maxLength={100} />
                  </Form.Item>
                  <Form.Item
                    label="Mô tả"
                    name="Description"
                    rules={[
                      ...(mode === "create"
                        ? [{ required: true, message: "Vui lòng nhập mô tả." }]
                        : []),
                      { max: 2000, message: "Mô tả tối đa 2000 ký tự." },
                    ]}
                    extra={
                      mode === "create"
                        ? "Mã chức vụ tự động sinh từ phòng ban và tên chức vụ."
                        : undefined
                    }
                  >
                    <Input.TextArea
                      placeholder="Nhập"
                      autoSize={{ minRows: 1, maxRows: 3 }}
                      maxLength={2000}
                    />
                  </Form.Item>
                </div>

                {permissionCatalogError ? null : isPermissionsLoading ? (
                  <div className="flex min-h-64 items-center justify-center">
                    <Spin />
                  </div>
                ) : (
                  <PermissionConfigs
                    permissions={catalog}
                    value={permissionKeys}
                    onChange={setPermissionKeys}
                  />
                )}

                <div className="mt-4 flex justify-end gap-2 border-t border-[#e5e5e5] pt-4">
                  <Button onClick={cancelForm}>Đóng</Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    disabled={
                      isPermissionsLoading ||
                      isDepartmentsLoading ||
                      Boolean(permissionCatalogError) ||
                      Boolean(departmentError)
                    }
                  >
                    {mode === "create" ? "Thêm mới" : "Lưu"}
                  </Button>
                </div>
              </Form>
            </div>
          ) : (
            <Empty description="Không tìm thấy chức vụ." />
          )}
        </div>
      )}
    </div>
  );
};

export default RolePage;
