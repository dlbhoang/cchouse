import { sendGTMEvent } from "@next/third-parties/google";
import { Tag, Tooltip } from "antd";
import type { ColumnsType } from "antd/lib/table";
import { CirclePlusIcon, CopyIcon, HistoryIcon, ImageIcon, ShoppingCartIcon, Trash2, VideoIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { mutate } from "swr";

import { Button } from "@/components/ui/button";
import { ProjectAddress } from "@/lib/components/admin/apartment/table/address-cell";
import BtnConfirm from "@/lib/components/shared/BtnConfirm";
import CustomerPhoneButton from "@/lib/components/shared/Button/customer-phone";
import RenderArea from "@/lib/components/shared/CustomRender/RenderArea";
import NoteModal from "@/lib/components/shared/noteModal";
import { appConst } from "@/lib/core/configs/appConst";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { CopyApartmentUnit } from "@/lib/core/utils/actionCopy";
import apartmentUnitApi from "@/services/api/apartment/unit/apartmentUnitApi";
import type { IApartmentUnitResponse } from "@/services/api/apartment/unit/IApartmentUnit";
import meApi from "@/services/api/meApi";
import type { IPropCompare } from "@/lib/interfaces/Property/IPropCompare";
import type { IUserLogged } from "@/types/next-auth";

type Props = {
  savedIds: number[];
  comparedIds: number[];
  onCompare: (item: IPropCompare) => void;
  userSession?: IUserLogged;
  handleOpenImages: (id: number) => void;
  handleOpenVideo: (val: string) => void;
  handleOpenContact: (id: number) => void;
  handleOpenHistory: (id: number) => void;
};

// EPaymentMethod: tỷ, triệu, triệu USD, USD; cùng tỷ giá với API.
const TO_VND: Record<number, number> = { 1: 1e9, 2: 1e6, 3: 23e9, 4: 23e3 };

const Line = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <span className="unit-label">{label}: </span>
    <b>{children}</b>
  </div>
);

// Bề rộng theo % để bảng luôn vừa khung (Figma: không cuộn ngang).
const columns = ({
  savedIds,
  comparedIds,
  onCompare,
  userSession,
  handleOpenImages,
  handleOpenVideo,
  handleOpenContact,
  handleOpenHistory,
}: Props): ColumnsType<IApartmentUnitResponse> => {
  const detail = (id: number, children: ReactNode) => (
    <Link href={`${AppRoutes.apartmentUnit.url}/${id}`} className="unit-link">{children}</Link>
  );

  return [
    {
      title: "Mã căn",
      dataIndex: "Code",
      width: "8%",
      render: (value, record) => (
        <>
          {detail(record.Id, value)}
          <Tooltip title="Lịch sử">
            <Button
              variant="ghost"
              size="icon-sm"
              className="rounded-full"
              aria-label={`Lịch sử căn ${value}`}
              onClick={() => handleOpenHistory(record.Id)}
              style={{ color: record.Status === 1 ? "#0688f0" : appConst.PROP_STATUS_COLORS[record.Status - 1] }}
            >
              <HistoryIcon className="size-5" />
            </Button>
          </Tooltip>
        </>
      ),
    },
    {
      title: "Giá",
      dataIndex: ["Contact", "DisplayPrice"],
      width: "8%",
      render: (value, record) => detail(record.Id, value),
    },
    {
      title: "Tên chung cư",
      dataIndex: ["Apartment", "Name"],
      width: "15%",
      render: (value, record) => (
        <>
          {detail(record.Id, value)}
          {(record.MainImage || record.Video) && (
            <div className="unit-media">
              {record.MainImage && (
                <Button type="button" size="icon-sm" className="property-media-button rounded-full" aria-label={`Xem ảnh căn ${record.Code}`} onClick={() => handleOpenImages(record.Id)}>
                  <ImageIcon />
                </Button>
              )}
              {record.Video && (
                <Button type="button" size="icon-sm" className="property-media-button rounded-full" aria-label={`Xem video căn ${record.Code}`} onClick={() => handleOpenVideo(record.Video?.toString() ?? "")}>
                  <VideoIcon />
                </Button>
              )}
            </div>
          )}
        </>
      ),
    },
    {
      title: "Địa chỉ",
      key: "Address",
      width: "15%",
      render: (_, record) => <ProjectAddress row={record.Apartment} />,
    },
    {
      title: "Block / Tầng",
      key: "Block",
      width: "11%",
      render: (_, record) => (
        <>
          <Line label="Block">{record.Block || "-"}</Line>
          <Line label="Tầng">{record.FloorNumber || "-"}</Line>
          <NoteModal
            title={`Mã căn: ${record.Code}`}
            historyId={record.Id}
            tableName="tblApartmentUnit"
            address={record.Apartment.DisplayAddress}
            value={record.Note ?? ""}
            handleChange={async (note) => {
              await apartmentUnitApi.quickUpdate({ Id: record.Id, Note: note ?? "" });
              mutate(apartmentUnitApi.mutateKey);
            }}
          />
        </>
      ),
    },
    {
      title: "Diện tích",
      dataIndex: "Area",
      width: "12%",
      render: (value, record) => (
        <>
          <Line label="Diện tích"><RenderArea area={value} /></Line>
          <Line label="Số phòng">{record.Bedroom ?? "-"}</Line>
          <Line label="Số toilet">{record.Bathroom ?? "-"}</Line>
        </>
      ),
    },
    { title: "Loại hình", dataIndex: "ApartmentUnitTypeName", width: "8%" },
    { title: "Hướng cửa", dataIndex: "DirectionName", width: "8%" },
    {
      title: "SĐT",
      align: "center",
      width: "5%",
      render: (_, record) =>
        record.Contact.IsHidePhone && record.UserAdminId !== userSession?.Id && userSession?.RoleName !== "Admin" ? (
          <span className="project-old-address">Ẩn</span>
        ) : (
          <CustomerPhoneButton typeName={record.Contact.TypeName} onClick={() => handleOpenContact(record.Id)} />
        ),
    },
    {
      key: "Action",
      title: "Hành động",
      align: "center",
      width: "10%",
      render: (_, record) => (
        <>
          {record.StatusName === "Chờ xoá" ? (
            [1, 2].includes(userSession?.RoleId ?? 0) && (
              <BtnConfirm
                type="icon"
                btnType="text"
                size="small"
                title={`Xoá căn ${record.Code}?`}
                icon={<Trash2 size={16} aria-label={`Xoá căn ${record.Code}`} />}
                onOkClick={async () => {
                  await apartmentUnitApi.delete(record.Id);
                  mutate(apartmentUnitApi.mutateKey);
                }}
              />
            )
          ) : (
            <span className="project-actions">
              <Tooltip title={savedIds.includes(record.Id) ? "Bỏ lưu" : "Lưu giỏ hàng"}>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="rounded-full"
                  aria-label={savedIds.includes(record.Id) ? "Bỏ lưu căn hộ" : "Lưu giỏ hàng"}
                  onClick={async () => {
                    await meApi.toggleSaveApartmentUnit(record.Id);
                    mutate(meApi.mutateSaveApartmentUnitKey);
                  }}
                >
                  <ShoppingCartIcon className={savedIds.includes(record.Id) ? "text-blue-500 fill-blue-500" : undefined} />
                </Button>
              </Tooltip>
              <Tooltip title="Sao chép">
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="rounded-full"
                  id={`btn-copy-apartment-unit-${record.Id}`}
                  aria-label="Sao chép căn hộ"
                  onClick={() => {
                    sendGTMEvent({ event: "copy_apartment_unit", value: record.Id });
                    navigator.clipboard.writeText(CopyApartmentUnit(record));
                  }}
                >
                  <CopyIcon className="size-4" />
                </Button>
              </Tooltip>
              <Tooltip title={comparedIds.includes(record.Id) ? "Bỏ khỏi so sánh" : "So sánh"}>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="rounded-full"
                  aria-label={comparedIds.includes(record.Id) ? "Bỏ căn hộ khỏi so sánh" : "So sánh căn hộ"}
                  onClick={() =>
                    onCompare({
                      Id: record.Id,
                      IsUnit: true,
                      Image: record.MainImage?.Path || appConst.PROP_FALLBACK_IMAGE,
                      PriceVnd: record.Contact.Price * (TO_VND[record.Contact.PaymentMethod] ?? 1),
                      DisplayPrice: record.Contact.DisplayPrice,
                      DisplayAddress: `${record.Code} - ${record.Apartment.Name}`,
                    })
                  }
                >
                  <CirclePlusIcon className={comparedIds.includes(record.Id) ? "text-blue-500 fill-blue-100" : undefined} />
                </Button>
              </Tooltip>
            </span>
          )}
          {record.Contact.NoBroker && <Tag color="warning" className="unit-tag">Miễn trung gian</Tag>}
        </>
      ),
    },
  ];
};

export default columns;
