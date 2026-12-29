import type { ColumnsType } from "antd/lib/table";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

import BtnConfirm from "@/lib/components/shared/BtnConfirm";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import type { AddressOpts } from "@/lib/interfaces/filter/ISearchOptions";
import type { IApartmentResponse } from "@/services/api/apartment/IApartment";
import { ProjectAddress } from "./address-cell";
import { ClampCell } from "./clamp-cell";

type Props = {
  opts: AddressOpts;
  onDelete: (id: number) => Promise<void>;
};

// Bề rộng theo % để bảng luôn vừa khung (Figma: không cuộn ngang).
const columns = ({ opts, onDelete }: Props): ColumnsType<IApartmentResponse> => [
  {
    title: "STT",
    key: "STT",
    width: 48,
    align: "center",
    render: (_, __, index) => (opts.pageIndex - 1) * opts.pageSize + index + 1,
  },
  {
    title: "Tên dự án",
    dataIndex: "Name",
    width: "16%",
    render: (value, row) => (
      <ClampCell>
        <Link href={`${AppRoutes.apartment.url}/${row.Id}`} className="project-name">{value}</Link>
      </ClampCell>
    ),
  },
  {
    title: "Địa chỉ",
    key: "Address",
    width: "20%",
    render: (_, row) => <ProjectAddress row={row} />,
  },
  {
    title: "Loại hình",
    dataIndex: "DisplayTypes",
    width: "12%",
    render: (value?: string[]) => <ClampCell>{value?.join(", ") || "—"}</ClampCell>,
  },
  { title: "Pháp lý", dataIndex: "LawName", width: "10%", render: (value) => value || "—" },
  { title: "Chủ đầu tư", dataIndex: "Investor", width: "12%", render: (value) => <ClampCell>{value || "—"}</ClampCell> },
  {
    title: "Quỹ căn trực thuộc",
    key: "Units",
    width: "16%",
    render: (_, row) =>
      row.SellCount || row.RentCount ? (
        <span className="project-units">
          <span className="project-unit project-unit--sell">{row.SellCount} Bán</span>
          <span className="project-unit project-unit--rent">{row.RentCount} Thuê</span>
        </span>
      ) : (
        <i className="project-old-address">Chưa có căn (0)</i>
      ),
  },
  {
    title: "Hành động",
    key: "action",
    width: "9%",
    align: "center",
    render: (_, row) => (
      <span className="project-actions">
        <Link href={`${AppRoutes.apartment.url}/${row.Id}/edit`} aria-label={`Sửa ${row.Name}`} title="Sửa">
          <Pencil size={16} />
        </Link>
        <BtnConfirm
          type="icon"
          btnType="text"
          size="small"
          title={`Xoá dự án ${row.Name}?`}
          icon={<Trash2 size={16} aria-label={`Xoá ${row.Name}`} />}
          onOkClick={() => onDelete(row.Id ?? 0)}
        />
      </span>
    ),
  },
];

export default columns;
