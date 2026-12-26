/* eslint-disable no-nested-ternary */
import { realDistrictName } from "@/lib/core/utils/myFormat";
import { sendGTMEvent } from "@next/third-parties/google";
import { Dropdown, Space, Tag, Tooltip, Typography } from "antd";
import { ColumnsType } from "antd/lib/table";
import {
  CirclePlusIcon,
  CopyIcon,
  HistoryIcon,
  ImageIcon,
  LoaderCircle,
  ShoppingCartIcon,
  Trash2Icon,
  VideoIcon,
} from "lucide-react";
import { ReactNode } from "react";
import { useState } from "react";
import { mutate } from "swr";
import { Button } from "@/components/ui/button";
import CustomerPhoneButton from "@/lib/components/shared/Button/customer-phone";
import RenderArea from "@/lib/components/shared/CustomRender/RenderArea";
import NoteModal from "@/lib/components/shared/noteModal";
import { appConst } from "@/lib/core/configs/appConst";
import { isSoldContactHidden } from "@/lib/core/utils/sold-contact";
import { ETransType } from "@/lib/core/enum";
import { CopyProp } from "@/lib/core/utils/actionCopy";
import { IPropResponse } from "@/lib/interfaces/Property/IProp";
import { IPropCompare } from "@/lib/interfaces/Property/IPropCompare";
import propertyApi from "@/services/api/property/propertyApi";
import userAdminApi from "@/services/api/userAdmin/userAdminApi";
import { IUserLogged } from "@/types/next-auth";

const { Text } = Typography;

const SavePropertyButton = ({ record }: { record: IPropResponse }) => {
  const [saving, setSaving] = useState(false);

  const toggleSaved = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await userAdminApi.toggleSaveProp(record.Id);
      await Promise.all([
        mutate(propertyApi.mutateKey),
        mutate(userAdminApi.mutateSavePropsKey),
      ]);
    } catch (error) {
      console.error("Unable to update saved property.", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Tooltip title={record.IsSaved ? "Bỏ lưu" : "Lưu giỏ hàng"}>
      <Button
        size="icon-sm"
        variant="ghost"
        className="rounded-full"
        aria-label={record.IsSaved ? "Bỏ lưu bất động sản" : "Lưu giỏ hàng"}
        aria-busy={saving}
        disabled={saving}
        onClick={() => void toggleSaved()}
      >
        {saving ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <ShoppingCartIcon
            className={
              record.IsSaved ? "text-blue-500 fill-blue-500" : undefined
            }
          />
        )}
      </Button>
    </Tooltip>
  );
};

const AlleyInfo = ({ record }: { record: IPropResponse }) => {
  return (
    <Space direction="vertical">
      {record.PropAddress.DistanceToFont > 0 && (
        <span>{`Cách MT: ${record.PropAddress.DistanceToFont} m`}</span>
      )}
      <span>{record.PropAddress.AlleyTurns} lần rẽ</span>
      {record.PropAddress?.AlleyValues?.map((e, idx) => (
        <Text key={idx.toString()}>
          Lần rẽ {idx + 1}: {e}m
        </Text>
      ))}
    </Space>
  );
};

type Props = {
  userSession?: IUserLogged;
  listCompare: IPropCompare[];
  onCompare: (item: IPropCompare) => void;
  handleOpenQU: (id: number) => void;
  handleOpenPreview: (id: number) => void;
  handleOpenImages: (id: number) => void;
  handleOpenVideo: (val: string) => void;
  handleOpenContact: (id: number) => void;
  handleOpenHistory: (id: number) => void;
  handleOpenMediaHistory: (record: IPropResponse, video: boolean) => void;
  handleOpenDetail: (id: number) => void;
};

const columns = ({
  userSession,
  listCompare,
  onCompare,
  handleOpenImages,
  handleOpenVideo,
  handleOpenContact,
  handleOpenHistory,
  handleOpenMediaHistory,
  handleOpenDetail,
}: // eslint-disable-next-line sonarjs/cognitive-complexity
Props): ColumnsType<IPropResponse> => {
  const detailLink = (id: number, children: ReactNode) => (
    <span
      className="cursor-pointer hover:text-blue-500"
      onClick={() => handleOpenDetail(id)}
    >
      {children}
    </span>
  );

  return [
    {
      title: "Mã",
      dataIndex: "Id",
      align: "left",
      width: 80,
      render(value, record) {
        return (
          <Space direction="vertical" align="center">
            {detailLink(record.Id, <Text>{value}</Text>)}
            <Tooltip title="Lịch sử">
              <Button
                variant="ghost"
                size="icon-sm"
                className="rounded-full"
                onClick={() => handleOpenHistory(record.Id)}
                style={{
                  color: record.Status === 1 ? "#0688f0" : appConst.PROP_STATUS_COLORS[record.Status - 1],
                }}
              >
                <HistoryIcon className="size-6" />
              </Button>
            </Tooltip>
          </Space>
        );
      },
    },
    {
      title: "Giá",
      dataIndex: "DisplayPrice",
      width: 120,
      render(value, record) {
        return (
          <Space direction="vertical">
            {detailLink(
              record.Id,
              <Text style={{ whiteSpace: "nowrap" }}>{value}</Text>
            )}
            <Text
              type="secondary"
              style={{ fontSize: 12, whiteSpace: "nowrap" }}
            >
              {record?.PricePerSquareMeter}
            </Text>
            {record.IsMonopoly && <Tag color="orange">Độc quyền</Tag>}
          </Space>
        );
      },
    },
    {
      title: "Số nhà, tên đường",
      dataIndex: ["PropAddress", "AddressNumber"],
      width: 130,
      render(value, record) {
        const { LandNumber, MapNumber } = record.PropAddress;
        return (
          <Space direction="vertical">
            {LandNumber ? (
              detailLink(
                record.Id,
                <>
                  <Text
                    style={{ whiteSpace: "nowrap" }}
                  >{`Thửa đất: ${LandNumber}`}</Text>
                  <br />
                  <Text style={{ whiteSpace: "nowrap" }}>
                    {`Tờ bản đồ: ${MapNumber}`}
                  </Text>
                </>
              )
            ) : (
              detailLink(
                record.Id,
                <>
                  <Text style={{ whiteSpace: "nowrap" }}>{`${
                    record.PropAddress.AddressNumber
                  } ${
                    record.PropAddress.SubAddressName
                      ? `(${record.PropAddress.SubAddressName})`
                      : ""
                  } ${record.PropAddress.StreetName ?? ""}`}</Text>
                  <br />
                  {record.PropAddress.OldAddressNumber && (
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Số cũ: {record.PropAddress.OldAddressNumber}
                    </Text>
                  )}
                  {record.PropAddress.OldStreetName && (
                    <>
                      <br />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        ({record.PropAddress.OldStreetName})
                      </Text>
                    </>
                  )}
                </>
              )
            )}
            <NoteModal
              title={`Mã BĐS: ${record?.Id}`}
              historyId={record.Id}
              address={record.PropAddress.DisplayAddress}
              value={record.Note}
              handleChange={async (note) => {
                await propertyApi.quickUpdate({
                  Id: record?.Id,
                  Note: note ?? "",
                });

                mutate(propertyApi.mutateKey);
              }}
            />
          </Space>
        );
      },
    },
    {
      title: "Xã phường quận",
      dataIndex: ["PropAddress", "WardName"],
      width: 160,
      render: (value, record) => {
        const oldParts = [
          record.PropAddress.OldWardName,
          record.PropAddress.OldDistrictName,
        ].filter(Boolean);

        return detailLink(
          record.Id,
          <>
            <Text>
              {[
                value,
                realDistrictName(record.PropAddress.DistrictName),
              ]
                .filter(Boolean)
                .join(", ")}
            </Text>
            {oldParts.length > 0 && (
              <>
                <br />
                <Text
                  style={{
                    color: "var(--Text-Muted, #737373)",
                    fontFamily: "Inter",
                    fontSize: "var(--Font-sizes-text-xs, 12px)",
                    fontStyle: "normal",
                    fontWeight: 400,
                    lineHeight: "var(--Line-height-text-xs, 16px)",
                  }}
                >
                  {oldParts.join(", ")} (cũ)
                </Text>
              </>
            )}
          </>
        );
      },
    },
    {
      title: "Loại BĐS",
      dataIndex: ["PropAddress", "PropTypeName"],
      width: 90,
      render: (value, record) =>
        detailLink(
          record.Id,
          <Space direction="vertical">
            <Text>{value}</Text>
            {record.PropAddress?.PropName && (
              <Tag color="processing">{record.PropAddress?.PropName}</Tag>
            )}
          </Space>
        ),
    },
    {
      title: "Kết cấu",
      dataIndex: "CustomDisplayStructures",
      width: 140,
      render(value, record) {
        return (
          <Space direction="vertical">
            {detailLink(record.Id, <Text>{value?.toString()}</Text>)}
            <Space>
              {record.MainImage && (
                <Button
                  type="button"
                  size="icon-sm"
                  className="property-media-button rounded-full"
                  onClick={() => {
                    handleOpenImages(record.Id);
                  }}
                >
                  <ImageIcon />
                </Button>
              )}
              {record.Video && (
                <Button
                  type="button"
                  size="icon-sm"
                  className="property-media-button rounded-full"
                  onClick={() => {
                    handleOpenVideo(record.Video);
                  }}
                >
                  <VideoIcon />
                </Button>
              )}
              <Dropdown
                trigger={["click"]}
                menu={{
                  items: [
                    { key: "image", label: "Lịch sử hình ảnh", icon: <ImageIcon size={16} /> },
                    { key: "video", label: "Lịch sử video", icon: <VideoIcon size={16} /> },
                  ],
                  onClick: ({ key }) => handleOpenMediaHistory(record, key === "video"),
                }}
              >
                <Button type="button" size="icon-sm" variant="ghost" aria-label="Lịch sử hình ảnh và video">
                  <HistoryIcon />
                </Button>
              </Dropdown>
            </Space>
          </Space>
        );
      },
    },
    {
      title: "Diện tích",
      dataIndex: "Area",
      width: 160,
      render(value, record) {
        return (
          <Space direction="vertical" className="property-area-cell">
            <RenderArea
              title="DTTT: "
              area={value}
              length={record.Length}
              width={record.Width}
              backSide={record.BackSide}
            />
            {record.PropAddress.AreaLegal > 0 &&
              record.TransType === ETransType.sell && (
                <RenderArea
                  title="DTCN: "
                  area={record.PropAddress.AreaLegal}
                  length={record.PropAddress.LengthLegal}
                  width={record.PropAddress.WidthLegal}
                  backSide={record.PropAddress.BackSideLegal}
                />
              )}
            {record.FloorArea > 0 && (
              <RenderArea title="DT sàn: " area={record.FloorArea} />
            )}
          </Space>
        );
      },
    },
    {
      title: "Vị trí",
      dataIndex: ["PropAddress", "LocationName"],
      width: 120,
      render(value, record) {
        return detailLink(
          record.Id,
          <Space direction="vertical">
            <Text>
              {value} {record.PropAddress.IsOneWay && "(1 chiều)"}{" "}
              {record.PropAddress.AlleyTurns === 1 &&
                record.PropAddress.AlleyValues?.length === 1 &&
                `${record.PropAddress.AlleyValues[0] ?? 0}m`}
            </Text>
            {record.PropAddress.StreetWidth > 0 && (
              <Text>Độ rộng: {record.PropAddress.StreetWidth} m</Text>
            )}
            {record.PropAddress.AlleyTurns > 1 && <AlleyInfo record={record} />}
            {record.PropAddress.LocationFeatureName && (
              <Tag color="#0a0a0a" style={{ color: "#fff", border: "none", borderRadius: 10, fontWeight: 500 }}>
                {record.PropAddress.LocationFeatureName}
              </Tag>
            )}
          </Space>
        );
      },
    },
    {
      title: "Hướng",
      dataIndex: ["PropAddress", "DirectionName"],
      width: 100,
    },
    {
      title: "SĐT",
      align: "center",
      width: 60,
      render: (value, record) => {
        return isSoldContactHidden(record) ||
          (record.IsHidePhone &&
            record.UserAdminId !== userSession?.Id &&
            userSession?.RoleName !== "Admin") ? (
          <Tag>Ẩn SĐT</Tag>
        ) : (
          <Space direction="vertical">
            <CustomerPhoneButton
              typeName={record.CustomerTypeName}
              onClick={() => handleOpenContact(record.Id)}
            />

            {record.IsHidePhone && <Tag>Ẩn SĐT</Tag>}
          </Space>
        );
      },
    },
    {
      key: "Action",
      title: "Hành động",
      align: "center",
      dataIndex: "CreatedDate",
      width: 138,
      render: (value, record) => (
        <Space direction="vertical">
          {record.StatusName === "Chờ xoá" ? (
            [1, 2].includes(userSession?.RoleId ?? 0) && (
              <Tooltip title="Xoá">
                <Button
                  size="sm"
                  variant="destructive"
                  className="rounded-full"
                  onClick={async () => {
                    await propertyApi.delete(record.Id);
                    mutate(propertyApi.mutateKey);
                  }}
                >
                  <Trash2Icon />
                </Button>
              </Tooltip>
            )
          ) : (
            <Space>
              <SavePropertyButton record={record} />
              <Tooltip
                title="Sao chép"
              >
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="rounded-full"
                  id={`btn-copy-property-${record.Id}`}
                  aria-label="Sao chép bất động sản"
                  onClick={() => {
                    sendGTMEvent({ event: "copy_property", value: record.Id });
                    navigator.clipboard.writeText(CopyProp(record));
                  }}
                >
                  <CopyIcon className="size-4" />
                </Button>
              </Tooltip>
              <Tooltip
                title={
                  listCompare.some((x) => x.Id === record.Id)
                    ? "Bỏ khỏi so sánh"
                    : "So sánh"
                }
              >
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="rounded-full"
                  aria-label="So sánh bất động sản"
                  onClick={() => {
                    onCompare({
                      Id: record.Id,
                      Image: record.MainImage ? record.MainImage.Path : appConst.PROP_FALLBACK_IMAGE,
                      PriceVnd: record.PriceVnd,
                      DisplayPrice: record.DisplayPrice,
                      PricePerSquareMeter: record.PricePerSquareMeter,
                      DisplayAddress: record.PropAddress.DisplayAddress,
                    });
                  }}
                >
                  <CirclePlusIcon
                    className={
                      listCompare.some((x) => x.Id === record.Id)
                        ? "text-blue-500 fill-blue-500"
                        : undefined
                    }
                  />
                </Button>
              </Tooltip>
            </Space>
          )}
          {record.NoBroker && <Tag color="warning">Miễn trung gian</Tag>}
        </Space>
      ),
    },
  ];
};

export default columns;
