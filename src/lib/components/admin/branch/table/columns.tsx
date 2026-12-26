/* eslint-disable no-nested-ternary */
import { Space, Typography } from "antd";
import { ColumnsType } from "antd/lib/table";
import dayjs from "dayjs";
import { SquarePenIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { mutate } from "swr";
import { Button } from "@/components/ui/button";
import BtnConfirm from "@/lib/components/shared/BtnConfirm";
import { appConst } from "@/lib/core/configs/appConst";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import branchApi from "@/services/api/branch/branchApi";
import { IBranchResponse } from "@/services/api/branch/IBranch";

const { Text } = Typography;

type Props = {
  onEdit: (item: IBranchResponse) => void;
};

const columns = ({ onEdit }: Props): ColumnsType<IBranchResponse> => {
  return [
    {
      title: "Mã",
      dataIndex: "Code",
      align: "center",
      width: 80,
      render(value: string) {
        return (
          <Space direction="vertical">
            <Text>{value}</Text>
          </Space>
        );
      },
    },
    {
      title: "Tên chi nhánh",
      dataIndex: "Name",
      width: 160,
      render(value, record) {
        const createdDate = record.CreatedDate
          ? dayjs(record.CreatedDate).format("DD/MM/YYYY")
          : appConst.TEXT_DEFAULT;
        return (
          <Space direction="vertical">
            <Text>{value}</Text>
            <Text className="branch-created-date">{createdDate}</Text>
          </Space>
        );
      },
    },
    {
      title: "Số lượng",
      dataIndex: "NumberOfUsers",
      align: "center",
      width: 120,
      render(value, record) {
        return (
          <Link
            className="branch-staff-count"
            href={`${AppRoutes.userAdmin.url}?BranchId=${record.Id}`}
          >
            {value ?? appConst.TEXT_DEFAULT}
          </Link>
        );
      },
    },
    {
      title: "Địa chỉ",
      dataIndex: ["Address", "DisplayAddress"],
      width: 304,
      render(value, record) {
        const address = record.Address;
        const fallbackAddress = [
          address?.AddressNumber,
          address?.StreetName,
          address?.WardName,
          address?.DistrictName,
          address?.ProvinceName,
        ]
          .filter(Boolean)
          .join(", ");

        return (
          <Space direction="vertical">
            {value || fallbackAddress || appConst.TEXT_DEFAULT}
          </Space>
        );
      },
    },
    {
      title: "Người phụ trách",
      dataIndex: ["Contact", "Name"],
      width: 320,
      render(value, record) {
        return (
          <Space className="branch-contact" direction="vertical" size={0}>
            <Text className="branch-contact-line">
              <span className="branch-contact-label">Họ tên:</span>{" "}
              {value || appConst.TEXT_DEFAULT}
            </Text>
            <Text className="branch-contact-line">
              <span className="branch-contact-label">SĐT:</span>{" "}
              {record.Contact?.Phone || appConst.TEXT_DEFAULT}
            </Text>
            <Text className="branch-contact-line">
              <span className="branch-contact-label">Email:</span>{" "}
              {record.Contact?.Email || appConst.TEXT_DEFAULT}
            </Text>
          </Space>
        );
      },
    },
    {
      title: "Chức vụ",
      dataIndex: "ContactPosition",
      width: 200,
      render(value: string | null | undefined) {
        return value || appConst.TEXT_DEFAULT;
      },
    },
    {
      key: "Action",
      title: "Hành động",
      align: "center",
      width: 120,
      render(value, record) {
        return (
          <Space>
            <Button variant="ghost" size="sm" onClick={() => onEdit(record)}>
              <SquarePenIcon />
            </Button>
            <BtnConfirm
              onOkClick={async () => {
                await branchApi.delete(record.Id ?? 0);
                mutate(branchApi.mutateKey);
              }}
              type="icon"
              danger
              icon={<Trash2Icon className="size-4" />}
            />
          </Space>
        );
      },
    },
  ];
};

export default columns;
