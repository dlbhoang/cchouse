import { MapPin, Search, TriangleAlert, X } from "lucide-react";

import {
  Button,
  Col,
  Form,
  type FormInstance,
  Input,
  List,
  message,
  Popover,
  Row,
  Space,
  Spin,
  Tag,
  Typography,
} from "antd";
import type { SearchProps } from "antd/es/input/Search";
import { useEffect, useState } from "react";

import { CombineAddress } from "@/lib/core/utils/myFormat";
import type { IAddressBase } from "@/lib/interfaces/base/IPropAddressBase";
import { useAdminContext } from "@/lib/stored";
import type { IGeocode } from "@/services/api/base/IGeocode";
import streetApi from "@/services/api/streetApi";
import utilsApi from "@/services/api/utilsApi";
import wardApi from "@/services/api/wardApi";
import { googleMapEmbedUrl, mapEmbedUrl } from "@/lib/core/utils/map-coordinates";
import { hasSelectedCoordinates } from "./map-selection";
import "./map.css";

type Props = {
  form: FormInstance;
  address: IAddressBase;
  onConfirm?: () => void;
  name: {
    placeId: string | string[];
    lng: string | string[];
    lat: string | string[];
  }; // fist item is PlaceId
};

const EmblededGoong = ({ form, name, address, onConfirm }: Props) => {
  const placeId: string | undefined = Form.useWatch(name.placeId, form);
  const lng: string | undefined = Form.useWatch(name.lng, form);
  const lat: string | undefined = Form.useWatch(name.lat, form);

  const { districts } = useAdminContext();
  const [search, setSearch] = useState<string>("");
  const [geocode, setGeocode] = useState<IGeocode>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Nhập theo địa chỉ cũ thì form chỉ đăng ký các trường Old*, useWatch không trả trường mới.
    const old = address as
      | { OldDistrictId?: number; OldWardId?: number; OldStreetId?: number; OldAddressNumber?: string }
      | undefined;
    const streetId = address?.StreetId || old?.OldStreetId;
    const wardId = address?.WardId || old?.OldWardId;
    if (streetId && wardId) {
      const districtId = address.DistrictId || old?.OldDistrictId;
      const fetch = async () => {
        const wardResult = await wardApi.getById(wardId);
        const streetResult = await streetApi.getById(streetId);

        setSearch(
          CombineAddress({
            AddressNumber: address.AddressNumber || old?.OldAddressNumber,
            StreetName: streetResult?.data?.Name,
            WardName: wardResult?.data?.Name,
            DistrictName: districts.find((x) => x.Id === Number(districtId))?.Name,
          }) ?? ""
        );
      };

      fetch();
    }
  }, [address, districts]);

  const [open, setOpen] = useState(false);

  const onSearch: SearchProps["onSearch"] = async (value) => {
    if (!value.trim()) {
      message.warning("Vui lòng nhập địa chỉ cần tìm.");
      return;
    }
    setLoading(true);
    setOpen(true);
    try {
      const result = await utilsApi.geocode(value);
      setGeocode(result.data);
    } catch {
      // Lỗi đã được axios interceptor báo; chỉ cần đóng danh sách đang tải.
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const ListGeocode = (
    <List
      itemLayout="horizontal"
      loading={loading}
      style={{ width: 400 }}
      dataSource={geocode?.results ?? []}
      renderItem={(item, index) => (
        <List.Item
          key={item.place_id}
          onClick={() => {
            setSearch(item.formatted_address);
            form.setFieldValue(name.placeId, item.place_id);
            form.setFieldValue(name.lng, item.geometry.location.lng);
            form.setFieldValue(name.lat, item.geometry.location.lat);
            setOpen(false);
          }}
        >
          <List.Item.Meta title={item.formatted_address.split(",")?.[0]} />
          {[item.compound?.commune, item.compound?.district, item.compound?.province].filter(Boolean).join(", ")}
        </List.Item>
      )}
    />
  );

  return (
    <Row gutter={12} className="property-location-map">
      <Col span={24}>
        <div className="property-location-map__canvas">
          <Spin
            spinning={!placeId}
            tip={
              <Space direction="vertical">
                <Typography.Title level={3}>
                  CHƯA CÓ THÔNG TIN TOẠ ĐỘ
                </Typography.Title>
                <Button onClick={() => onSearch(search)}>Tìm vị trí</Button>
              </Space>
            }
            indicator={<TriangleAlert size={16} />}
          >
            <iframe
              title="my_embed_goong"
              height={658}
              width="100%"
              src={mapEmbedUrl(placeId, lat, lng) ?? googleMapEmbedUrl("10.7769,106.7009", 12) /* trung tâm TP.HCM; q="Hồ Chí Minh" bị Google hiểu sang Lào */}
            />
          </Spin>
          <div className="property-location-map__search">
            <Popover
              open={open}
              onOpenChange={setOpen}
              content={ListGeocode}
              trigger="click"
              placement="bottom"
            >
              <Input.Search
                enterButton={<Search size={16} strokeWidth={1.8} />}
                allowClear={{ clearIcon: <X size={14} strokeWidth={1.8} /> }}
                style={{ width: "min(400px, 100%)" }}
                value={search}
                onSearch={onSearch}
                loading={loading}
              />
            </Popover>
          </div>
          {hasSelectedCoordinates(placeId, lat, lng) && (
            <div className="property-location-map__selection">
              <MapPin size={24} aria-hidden="true" />
              <div>
                <strong>{search}</strong>
                <span>Vĩ độ: {lat} &nbsp; Kinh độ: {lng}</span>
              </div>
              <Button type="primary" onClick={onConfirm}>Xác nhận</Button>
            </div>
          )}
        </div>
      </Col>

      <Col span={24}>
        {placeId ? (
          <Tag color="success">Đã lấy được vị trí: {`${lat},${lng}`}</Tag>
        ) : (
          <Tag>Chưa có thông tin vị trí</Tag>
        )}
      </Col>
    </Row>
  );
};

export default EmblededGoong;
