"use client";

import { Checkbox, Popover, Tag } from "antd";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { IRolePermissionDefinition } from "@/lib/interfaces/IRole";

type Props = {
  permissions: IRolePermissionDefinition[];
  value: string[];
  onChange: (permissionKeys: string[]) => void;
  readOnly?: boolean;
};

const actionColumns = [
  { key: "view", label: "Xem" },
  { key: "add", label: "Thêm" },
  { key: "edit", label: "Sửa" },
  { key: "delete", label: "Xóa" },
];

type ResourceGroup = {
  key: string;
  name: string;
  permissions: IRolePermissionDefinition[];
};

type ModuleGroup = {
  name: string;
  resources: ResourceGroup[];
  permissions: IRolePermissionDefinition[];
};

const PermissionConfigs = ({
  permissions,
  value,
  onChange,
  readOnly = false,
}: Props) => {
  const selectedKeys = useMemo(() => new Set(value), [value]);
  const modules = useMemo(() => {
    const moduleGroups = new Map<string, ModuleGroup>();

    permissions.forEach((permission) => {
      let module = moduleGroups.get(permission.ModuleName);
      if (!module) {
        module = {
          name: permission.ModuleName,
          resources: [],
          permissions: [],
        };
        moduleGroups.set(permission.ModuleName, module);
      }

      module.permissions.push(permission);
      let resource = module.resources.find(
        (item) => item.key === permission.ResourceKey,
      );
      if (!resource) {
        resource = {
          key: permission.ResourceKey,
          name: permission.ResourceName,
          permissions: [],
        };
        module.resources.push(resource);
      }
      resource.permissions.push(permission);
    });

    return [...moduleGroups.values()];
  }, [permissions]);

  // The side column lists one screen's extra permissions, so it opens only for a selected row.
  // A read-only view starts on the first screen that has any.
  const [activeKey, setActiveKey] = useState<string | undefined>(() =>
    readOnly
      ? permissions.find((permission) => permission.ActionKey.startsWith("other:"))?.ResourceKey
      : undefined,
  );
  const otherPermissions = permissions.filter(
    (permission) =>
      permission.ResourceKey === activeKey && permission.ActionKey.startsWith("other:"),
  );
  const [collapsedModules, setCollapsedModules] = useState<Set<string>>(
    () => new Set(),
  );
  const updateSelection = (keys: string[], checked: boolean) => {
    const next = new Set(value);
    keys.forEach((key) => {
      if (checked) next.add(key);
      else next.delete(key);
    });
    onChange([...next]);
  };

  const renderCheckbox = (keys: string[]) => {
    if (keys.length === 0) return <span className="text-[#a3a3a3]">—</span>;

    const selected = keys.filter((key) => selectedKeys.has(key));
    return (
      <Checkbox
        aria-label={keys.length === 1 ? keys[0] : "Chọn quyền"}
        checked={selected.length === keys.length}
        indeterminate={selected.length > 0 && selected.length < keys.length}
        disabled={readOnly}
        onChange={(event) => updateSelection(keys, event.target.checked)}
      />
    );
  };

  const getKeys = (resource: ResourceGroup, action: string) =>
    resource.permissions
      .filter((permission) => permission.ActionKey === action)
      .map((permission) => permission.Key);

  return (
    <div>
      {!readOnly && (
        <div className="mb-3">
          <h2 className="m-0 text-base font-semibold">Ma trận phân quyền:</h2>
        </div>
      )}

      <div className={`grid min-w-0 grid-cols-1 gap-2 ${activeKey ? "xl:grid-cols-[minmax(0,1fr)_250px]" : ""}`}>
        <div className="max-h-[660px] min-w-0 overflow-auto rounded-lg border border-[#e5e5e5]">
          <table className="role-permission-matrix w-full min-w-[700px] border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-[#f5f5f5] text-left">
              <tr className="h-11 border-b border-[#e5e5e5]">
                <th className="min-w-[220px] px-3 font-medium">
                  Module / Màn hình
                  {!readOnly && permissions.length > 0 && (
                    <label className="ml-3 inline-flex cursor-pointer items-center gap-2 font-normal">
                      {renderCheckbox(permissions.map((permission) => permission.Key))} Chọn tất cả
                    </label>
                  )}
                </th>
                {actionColumns.map((action) => (
                  <th key={action.key} className="w-[82px] px-2 text-center font-medium">
                    {action.label}
                  </th>
                ))}
                <th className="w-[150px] px-2 text-center font-medium">Khác</th>
              </tr>
            </thead>
            <tbody>
              {modules.map((module) => (
                <ModuleRows
                  key={module.name}
                  module={module}
                  getKeys={getKeys}
                  renderCheckbox={renderCheckbox}
                  selectedKeys={selectedKeys}
                  updateSelection={updateSelection}
                  readOnly={readOnly}
                  activeKey={activeKey}
                  onSelectResource={setActiveKey}
                  expanded={!collapsedModules.has(module.name)}
                  onToggle={() =>
                    setCollapsedModules((current) => {
                      const next = new Set(current);
                      if (next.has(module.name)) next.delete(module.name);
                      else next.add(module.name);
                      return next;
                    })
                  }
                />
              ))}
            </tbody>
          </table>
        </div>

        {activeKey && (
        <aside className="max-h-[660px] overflow-auto rounded-lg border border-[#e5e5e5]">
          <div className="sticky top-0 z-10 border-b border-[#e5e5e5] bg-[#f5f5f5] px-3 py-3 text-sm font-medium">
            Chức năng khác
          </div>
          {otherPermissions.length === 0 ? (
            <p className="px-3 py-4 text-sm text-[#737373]">Không có quyền khác.</p>
          ) : (
            otherPermissions.map((permission) => (
              <label
                key={permission.Key}
                className="flex min-h-11 cursor-pointer items-start gap-2 border-b border-[#e5e5e5] px-3 py-3 text-sm last:border-b-0"
              >
                <Checkbox
                  checked={selectedKeys.has(permission.Key)}
                  disabled={readOnly}
                  onChange={(event) =>
                    updateSelection([permission.Key], event.target.checked)
                  }
                />
                <span>{permission.ActionName}</span>
              </label>
            ))
          )}
        </aside>
        )}
      </div>
    </div>
  );
};

type ModuleRowsProps = {
  module: ModuleGroup;
  getKeys: (resource: ResourceGroup, action: string) => string[];
  renderCheckbox: (keys: string[]) => ReactNode;
  selectedKeys: Set<string>;
  updateSelection: (keys: string[], checked: boolean) => void;
  readOnly: boolean;
  activeKey?: string;
  onSelectResource: (key: string) => void;
  expanded: boolean;
  onToggle: () => void;
};

const ModuleRows = ({
  module,
  getKeys,
  renderCheckbox,
  selectedKeys,
  updateSelection,
  readOnly,
  activeKey,
  onSelectResource,
  expanded,
  onToggle,
}: ModuleRowsProps) => {
  return (
    <>
      <tr className="h-11 border-b border-[#e5e5e5] bg-[#fafafa]">
        <td className="px-3 font-semibold">
          <button
            type="button"
            className="flex items-center gap-2 border-0 bg-transparent p-0 text-left font-semibold"
            aria-expanded={expanded}
            onClick={onToggle}
          >
            {expanded ? (
              <ChevronDown className="size-4" />
            ) : (
              <ChevronRight className="size-4" />
            )}
            {module.name}
            <Tag color="#0688f0" className="m-0 rounded-full border-0 leading-5">
              {module.resources.length}
            </Tag>
          </button>
        </td>
        {actionColumns.map((action) => {
          const keys = module.resources.flatMap((resource) =>
            getKeys(resource, action.key),
          );
          return (
            <td key={action.key} className="px-2 text-center">
              {renderCheckbox(keys)}
            </td>
          );
        })}
        <td className="px-2 text-center" />
      </tr>
      {expanded && module.resources.map((resource) => {
        const customPermissions = resource.permissions.filter((permission) =>
          permission.ActionKey.startsWith("other:"),
        );

        const granted = customPermissions.filter((permission) => selectedKeys.has(permission.Key)).length;
        const customLabel = !granted
          ? "Custom"
          : `${granted === customPermissions.length ? "Full" : "Custom"} (${granted})`;

        return (
          <tr
            key={resource.key}
            onClick={() => onSelectResource(resource.key)}
            className={`h-12 cursor-pointer border-b border-[#e5e5e5] last:border-b-0 ${resource.key === activeKey ? "bg-[#eff6ff]" : ""}`}
          >
            <td className="px-3 pl-8 text-[#262626]"><span aria-hidden="true" className="mr-2 text-[#a3a3a3]">↳</span><button type="button" aria-pressed={resource.key === activeKey} className="border-0 bg-transparent p-0 text-left">{resource.name}</button></td>
            {actionColumns.map((action) => (
              <td key={action.key} className="px-2 text-center">
                {renderCheckbox(getKeys(resource, action.key))}
              </td>
            ))}
            <td className="px-2 text-center">
              {customPermissions.length > 0 ? (
                <Popover
                  trigger="click"
                  placement="bottomRight"
                  content={
                    <div className="w-56">
                      {customPermissions.map((permission) => (
                        <label
                          key={permission.Key}
                          className="flex cursor-pointer items-start gap-2 border-b border-[#f0f0f0] py-2 last:border-b-0"
                        >
                          <Checkbox
                            checked={selectedKeys.has(permission.Key)}
                            disabled={readOnly}
                            onChange={(event) =>
                              updateSelection([permission.Key], event.target.checked)
                            }
                          />
                          <span className="text-sm">{permission.ActionName}</span>
                        </label>
                      ))}
                    </div>
                  }
                >
                  <button
                    type="button"
                    disabled={readOnly}
                    className="inline-flex items-center gap-2 rounded-full border border-[#e5e5e5] bg-white px-3 py-1 text-xs disabled:cursor-default"
                    aria-label={`Tùy chỉnh quyền khác ${resource.name}`}
                  >
                    {customLabel} <ChevronDown className="size-3" />
                  </button>
                </Popover>
              ) : (
                <span className="text-[#a3a3a3]">—</span>
              )}
            </td>
          </tr>
        );
      })}
    </>
  );
};

export default PermissionConfigs;
