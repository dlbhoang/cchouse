/* eslint-disable no-nested-ternary */
import type { ColumnsType } from "antd/lib/table";

import dayjs from "dayjs";
import { Edit, Eye, Trash2 } from "lucide-react";
import { calculateDuration } from "@/lib/utils";
import type { IUserAdminLookup } from "@/services/api/userAdmin/IUserAdmin";
import type { ILeaveResponse } from "../types/leave-response";

type Props = {
  users: IUserAdminLookup[];
  onDetail: (item: ILeaveResponse) => void;
  onEdit: (item: ILeaveResponse) => void;
  onDelete: (item: ILeaveResponse) => void;
};

const columns = ({ users, onDetail, onEdit, onDelete }: Props): ColumnsType<ILeaveResponse> => {
  return [
    {
      title: "Mã",
      dataIndex: "Id",
      align: "center",
      width: 80,
    },

    {
      title: "Người xin nghỉ",
      dataIndex: "UserRequestName",
      width: 192,
      render(value, record) {
        return (
          <div className="leave-cell-stack">
            <p>{value}</p>
            <span className="leave-cell-muted">
              Ngày tạo: {record.CreatedDate ? dayjs(record.CreatedDate).format("DD/MM/YYYY HH:mm") : ""}
            </span>
          </div>
        );
      },
    },
    {
      title: "Chức vụ",
      width: 155,
      render(_, record) {
        return users.find((user) => user.Id === record.UserRequestId)?.RoleName ?? "";
      },
    },
    {
      title: "Ngày nghỉ",
      dataIndex: "StartDate",
      width: 174,
      render(value, record) {
        return (
          <div className="leave-cell-stack">
            <p className="text-sm">
              Tổng: <strong>{calculateDuration(value, record.EndDate)}</strong>{" "}
              ngày nghỉ
            </p>
            <span className="leave-cell-muted">
              {dayjs(value).format("DD/MM/YYYY")} -{" "}
              {dayjs(record.EndDate).format("DD/MM/YYYY")}
            </span>
          </div>
        );
      },
    },
    {
      title: "Lý do nghỉ",
      dataIndex: "RequestNotes",
      width: 265,
      render(value, record) {
        return <div className="leave-reason"><span>{value}</span>{value && value.length > 30 && <button type="button" onClick={() => onDetail(record)}>Xem thêm</button>}</div>;
      },
    },

    {
      title: "Người duyệt",
      dataIndex: "UserApprovedName",
      width: 135,
      render(value, record) {
        if (!value) {
          return null;
        }

        return (
          <div className="leave-cell-stack">
            <p>{value}</p>
            <span className="leave-cell-muted">
              {record.ApprovedDate ? dayjs(record.ApprovedDate).format("DD/MM/YYYY HH:mm") : ""}
            </span>
          </div>
        );
      },
    },

    {
      title: "Trạng thái",
      dataIndex: "StatusName",
      width: 135,
      render(value, record) {
        const data = value?.toLowerCase() ?? "";
        return (
          <div className="leave-cell-stack">
            <span className={`leave-status ${data === "chờ duyệt" ? "pending" : data === "đã duyệt" ? "approved" : "rejected"}`}>{value}</span>
            {record.ApprovedNotes && (
              <span className="leave-cell-muted">
                {record.ApprovedNotes}
              </span>
            )}
          </div>
        );
      },
    },
    // Chi tiết
    {
      title: "Chi tiết",
      dataIndex: "ApprovedNotes",
      width: 135,
      render(value, record) {
        return (
          <div className="leave-row-actions">
              <button type="button" aria-label="Xem chi tiết" onClick={() => onDetail(record)}><Eye size={16} /></button>
              <button type="button" aria-label="Sửa đơn" onClick={() => onEdit(record)}><Edit size={16} /></button>
              <button type="button" aria-label="Xóa đơn" disabled={record.StatusName !== "Chờ duyệt"} title={record.StatusName === "Chờ duyệt" ? "Xóa đơn" : "Chỉ xóa được đơn đang chờ duyệt"} onClick={() => onDelete(record)}><Trash2 size={16} /></button>
          </div>
        );
      },
    },
  ];
};

export default columns;
