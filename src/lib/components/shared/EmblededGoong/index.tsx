import { MapPin, Search, X } from "lucide-react";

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
  Tag,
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
import dynamic from "next/dynamic";
import { hasSelectedCoordinates } from "./map-selection";
import "./map.css";

const PickMap = dynamic(() => import("./pick-map"), { ssr: false });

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
  // Nhãn của điểm đang chọn; tách khỏi ô tìm kiếm để gõ chữ không đổi nhãn khi toạ độ chưa đổi.
  const [pickedLabel, setPickedLabel] = useState("");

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
            setPickedLabel(item.formatted_address);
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
          <PickMap
            position={hasSelectedCoordinates("x", lat, lng) ? { lat: Number(lat), lng: Number(lng) } : undefined}
            onPick={({ lat: pickedLat, lng: pickedLng }) => {
              // Toạ độ chọn tay không có PlaceId của Goong: đánh dấu "osm:" như toạ độ lấy từ OSM.
              if (!placeId) form.setFieldValue(name.placeId, "osm:pin");
              setPickedLabel("Điểm đã chọn trên bản đồ");
              form.setFieldValue(name.lat, Number(pickedLat.toFixed(7)));
              form.setFieldValue(name.lng, Number(pickedLng.toFixed(7)));
            }}
          />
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
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nhập địa chỉ cần tìm"
                onSearch={onSearch}
                loading={loading}
              />
            </Popover>
          </div>
          {hasSelectedCoordinates(placeId, lat, lng) && (
            <div className="property-location-map__selection">
              <MapPin size={24} aria-hidden="true" />
              <div>
                <strong>{pickedLabel || "Vị trí đã lưu của BĐS"}</strong>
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
          <Tag>Chưa có vị trí: tìm địa chỉ hoặc bấm lên bản đồ để chọn</Tag>
        )}
      </Col>
    </Row>
  );
};

export default EmblededGoong;
