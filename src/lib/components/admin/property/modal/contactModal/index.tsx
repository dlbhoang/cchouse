import { Collapse as LucideCollapse } from "@/lib/components/antd-lucide";
import { mapEmbedUrl } from "@/lib/core/utils/map-coordinates";
import { Modal as LucideModal } from "@/lib/components/antd-lucide";

import {Button, Col, Descriptions, Empty, Row, Space, Tag, Typography} from "antd";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { mutate } from "swr";

import RenderArea from "@/lib/components/shared/CustomRender/RenderArea";
import RenderPhone from "@/lib/components/shared/CustomRender/RenderPhone";
import { getValidVietnameseMobileNumbers } from "@/lib/components/shared/MyFormItem/MultiplePhoneNumber/phone-validation";
import { TransStatusConfirm } from "@/lib/components/shared/MyConfirm";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { isSoldContactHidden } from "@/lib/core/utils/sold-contact";
import { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import { IPropResponse } from "@/lib/interfaces/Property/IProp";
import propertyApi from "@/services/api/property/propertyApi";
import { useRevealPhone } from "@/lib/hooks/useRevealPhone";
import PropertySubTable from "../../table/subTable";
import { MapIcon } from "lucide-react";

const { Link } = Typography;
const { Panel } = LucideCollapse;

const fetchContactModalData = async (
  propertyId: number,
  transType: IPropResponse["TransType"],
  phoneSearch: string,
) => {
  const relatedPropertiesRequest = phoneSearch
    ? propertyApi.get({
        pageIndex: 1,
        pageSize: 100,
        search: phoneSearch,
        TransType: transType,
      } as IPropAdminOpts)
    : Promise.resolve(undefined);
  const [detail, relatedProperties] = await Promise.all([
    propertyApi.getById(propertyId),
    relatedPropertiesRequest,
  ]);

  return {
    detail: detail.data,
    relatedProperties: relatedProperties?.data ?? [],
    totalRow: relatedProperties?.totalRow ?? 0,
  };
};

type RelatedPropertiesSectionProps = {
  phoneSearch: string;
  propOfCustomer: IPropResponse[];
  loading: boolean;
  totalRow: number;
};

const RelatedPropertiesSection = ({
  phoneSearch,
  propOfCustomer,
  loading,
  totalRow,
}: RelatedPropertiesSectionProps) => (
  <Col span={24}>
    <LucideCollapse ghost size="small">
      <Panel
        header={
          <Row justify="space-between">
            <Col>
              <Space style={{ fontWeight: 700 }}>
                {phoneSearch
                  ? `Tìm được ${totalRow} BĐS trong kho dữ liệu`
                  : "Không có số điện thoại hợp lệ để tìm BĐS liên quan"}
              </Space>
            </Col>
            {phoneSearch && (
              <Col>
                <Link
                  href={`${AppRoutes.property.url}?Search=${encodeURIComponent(phoneSearch)}`}
                >
                  Xem tất cả
                </Link>
              </Col>
            )}
          </Row>
        }
        key="related-properties"
      >
        {phoneSearch ? (
          <PropertySubTable data={propOfCustomer} loading={loading} />
        ) : (
          <Empty description="Chưa có SĐT hợp lệ để tra cứu" />
        )}
      </Panel>
    </LucideCollapse>
  </Col>
);

type Props = {
  isModalOpen: boolean;
  model: IPropResponse;
  handleCancel: () => void;
  onOpenDetail?: (id: number) => void;
};

const ContactModal = ({
  isModalOpen,
  model,
  handleCancel,
  onOpenDetail,
}: Props) => {
  const router = useRouter();
  const { data: session } = useSession();
  const [showMap, setShowMap] = useState<boolean>(false);

  const [propOfCustomer, setPropOfCustomer] = useState<IPropResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [totalRow, setTotalRow] = useState(0);
  const [data, setData] = useState<IPropResponse>();
  const propertyId = model.Id;
  const transType = model.TransType;
  const phone = useRevealPhone(propertyId, model.CustomerPhone);
  // Số đã che không tìm được tin liên quan: chỉ tìm sau khi "Xem SĐT" (hoặc khi API đã trả số đầy đủ).
  const phoneSearch = getValidVietnameseMobileNumbers(
    phone.revealed ?? phone.listed,
  ).join(",");

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const result = await fetchContactModalData(
          propertyId,
          transType,
          phoneSearch,
        );
        setData(result.detail);
        setPropOfCustomer(result.relatedProperties);
        setTotalRow(result.totalRow);
      } catch (error) {
        console.error("Unable to load property contact details.", error);
      } finally {
        setLoading(false);
      }
    };
    void fetch();
  }, [phoneSearch, propertyId, transType]);

  return (
    data && (
      <LucideModal
        title={
          <Row
            justify="space-between"
            style={{ marginRight: 15 }}
            gutter={[12, 12]}
          >
            <Col>
              <Space>
                <Tag>{`Mã: ${data?.Id}`}</Tag>
                {`${data?.CustomerTypeName}: ${data?.CustomerName}`}
              </Space>
            </Col>
            <Col>
              <Space>
                <Button
                  style={{ backgroundColor: "orange" }}
                  onClick={() =>
                    router.push(`${AppRoutes.feed.url}/add?propId=${data.Id}`)
                  }
                >
                  Đăng tin
                </Button>
                <Button
                  onClick={() => {
                    handleCancel();
                    if (onOpenDetail) {
                      onOpenDetail(data.Id);
                    } else {
                      router.push(`${AppRoutes.property.url}/${data.Id}`);
                    }
                  }}
                >
                  Chỉnh sửa
                </Button>
              </Space>
            </Col>
          </Row>
        }
        open={isModalOpen}
        width={1200}
        onCancel={() => {
          setData(undefined);
          handleCancel();
        }}
        footer={
          <Row justify="space-between" gutter={[12, 12]}>
            <Col>
              <TransStatusConfirm
                propId={data.Id}
                transType={Number(data.TransType)}
                transStatus={data.Status}
                soldPhones={data.CustomerPhone}
                phoneLocked={data.NeedsNewPhone}
                handleOkClick={async (val, reason, newPhone) => {
                  await propertyApi.quickUpdate({
                    Id: data.Id,
                    Status: val,
                    Note: reason,
                    CustomerPhone: newPhone ? [newPhone] : undefined,
                  });
                  mutate(propertyApi.mutateKey);
                  handleCancel();
                }}
              />
            </Col>
            <Col>
              <Button
                icon={<MapIcon className="size-4" />}
                type="dashed"
                onClick={() => setShowMap(!showMap)}
                disabled={!data.PropAddress?.PlaceId}
              >
                {`Xem bản đồ ${
                  !data.PropAddress.PlaceId ? "(chưa có vị trí)" : ""
                }`}
              </Button>
            </Col>
            {showMap && mapEmbedUrl(data.PropAddress.PlaceId, data.PropAddress.Lat, data.PropAddress.Lng) && (
              <Col span={24}>
                <iframe
                  title="my_embed_goong"
                  height={500}
                  width="100%"
                  src={mapEmbedUrl(data.PropAddress.PlaceId, data.PropAddress.Lat, data.PropAddress.Lng)}
                />
              </Col>
            )}
          </Row>
        }
      >
        <Row>
          <Col span={24}>
            <Descriptions
              layout="horizontal"
              size="small"
              column={{ xs: 1, lg: 1, xl: 2 }}
              // bordered
            >
              <Descriptions.Item label="Địa chỉ" span={2}>
                {`${data.PropAddress.AddressNumber} ${data.PropAddress.StreetName}, ${data.PropAddress.WardName}, ${data.PropAddress.DistrictName}`}
              </Descriptions.Item>
              <Descriptions.Item label="Giá">
                {data?.DisplayPrice ?? "--"}
              </Descriptions.Item>
              <Descriptions.Item label="Diện tích TT">
                <RenderArea
                  area={data.Area}
                  length={data.Length}
                  width={data.Width}
                />
              </Descriptions.Item>
              <Descriptions.Item label="Kết cấu">
                {data.CustomDisplayStructures
                  ? data?.CustomDisplayStructures?.toString()
                  : "--"}
              </Descriptions.Item>
              <Descriptions.Item label="Vị trí">
                {data.PropAddress.LocationName}
              </Descriptions.Item>
              <Descriptions.Item label="Hướng">
                {data.PropAddress.DirectionName}
              </Descriptions.Item>

              <Descriptions.Item label="Pháp lý">
                {data?.PropAddress.DisplayLaws?.toString()}
              </Descriptions.Item>

              <Descriptions.Item label="Tiện ích">
                {data?.DisplayUtilities?.join(", ") ?? "--"}
              </Descriptions.Item>
              <Descriptions.Item label="Trang thiết bị">
                {data?.DisplayEquipments?.join(", ") ?? "--"}
              </Descriptions.Item>
              <Descriptions.Item label="Tình trạng nhà">
                {data?.PropAddress.StatusUsageName ?? "--"}
              </Descriptions.Item>
              <Descriptions.Item label="Điện thoại">
                {!isSoldContactHidden(data) &&
                ([1, 2].includes(session?.user.RoleId ?? 0) ||
                  session?.user.Id === data?.UserAdminId ||
                  !data?.IsHidePhone) ? (
                  phone.revealed ? (
                    <Space>
                      <RenderPhone phones={phone.revealed} />
                      {phone.quota && <Typography.Text type="secondary">{phone.quota}</Typography.Text>}
                    </Space>
                  ) : (
                    <Space>
                      <span>{phone.listed.join(", ") || "--"}</span>
                      {phone.listed.length > 0 && (
                        <Button size="small" loading={phone.loading} onClick={phone.reveal}>
                          Xem SĐT
                        </Button>
                      )}
                    </Space>
                  )
                ) : (
                  <span>SĐT đang bị ẩn, vui lòng liên hệ quản lý</span>
                )}
              </Descriptions.Item>
            </Descriptions>
          </Col>
          <RelatedPropertiesSection
            phoneSearch={phoneSearch}
            propOfCustomer={propOfCustomer}
            loading={loading}
            totalRow={totalRow}
          />
        </Row>
      </LucideModal>
    )
  );
};

export default ContactModal;
