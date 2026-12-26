import { Space, Tag, Typography } from "antd";
import { ColumnsType } from "antd/lib/table";
import dayjs from "dayjs";
import { History, ImageIcon, VideoIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import PhoneBtn from "@/components/ui/button/phone-btn";
import RenderArea from "@/lib/components/shared/CustomRender/RenderArea";
import { appConst } from "@/lib/core/configs/appConst";
import { FormatNumber } from "@/lib/core/utils/myFormat";
import { IFeedResponse } from "@/services/api/feed/IFeed";
import { fileServices } from "@/services/api/services/fileServices";

const { Text, Paragraph } = Typography;

type FeedImageCellProps = {
  record: IFeedResponse;
  handleOpenImages: (images: IFeedResponse["Property"]["Images"]) => void;
};

const FeedImageCell = ({ record, handleOpenImages }: FeedImageCellProps) => {
  const [imageFailed, setImageFailed] = useState(false);
  const image = record.Property.Images?.[0];
  const src = typeof image === "string"
    ? fileServices.mapFromString(image)?.[0]?.url
    : image?.url;

  return (
    <button
      type="button"
      className="feed-management-image"
      aria-label={`Xem hình ảnh tin ${record.Id}`}
      onClick={() => handleOpenImages(record.Property.Images)}
    >
      {src && !imageFailed ? (
        <img src={src} alt="" onError={() => setImageFailed(true)} />
      ) : (
        <ImageIcon size={20} aria-hidden="true" />
      )}
    </button>
  );
};

type Props = {
  detailHref: (id: number) => string;
  handleOpenPreview: (item: IFeedResponse) => void;
  handleOpenImages: (images: IFeedResponse["Property"]["Images"]) => void;
  handleOpenVideo: (val: string) => void;
  layout?: "default" | "management" | "member";
  showReason?: boolean;
  status?: number;
};

const columns = ({
  detailHref,
  handleOpenPreview,
  handleOpenImages,
  handleOpenVideo,
  layout = "default",
  showReason,
  status,
}: Props): ColumnsType<IFeedResponse> => {
  const idColumn: ColumnsType<IFeedResponse>[number] = {
    title: "Mã tin",
    dataIndex: "Id",
    width: 64,
    align: "center",
    render: (value) => (
      <Space direction="vertical" size={2}>
        <Text>{value}</Text>
        <History className="feed-management-history-icon" size={24} aria-hidden="true" />
      </Space>
    ),
  };
  const transactionColumn: ColumnsType<IFeedResponse>[number] = {
    title: "Loại giao dịch",
    width: 103,
    render: (_, record) => (
      <Space direction="vertical">
        <Tag color={record.Property.TransType === 1 ? "success" : "blue"}>
          {record.Property.TransTypeName}
        </Tag>
        <Text type="secondary">{record.ViewCount} lượt xem</Text>
      </Space>
    ),
  };
  const imageColumn: ColumnsType<IFeedResponse>[number] = {
    title: "Hình ảnh",
    width: 112,
    render: (_, record) => (
      <FeedImageCell
        key={record.Id}
        record={record}
        handleOpenImages={handleOpenImages}
      />
    ),
  };
  const managementContentColumn: ColumnsType<IFeedResponse>[number] = {
    title: "Nội dung",
    width: 238,
    dataIndex: "Title",
    render: (value: string, record) => (
      <Space direction="vertical" size={6}>
        <Paragraph ellipsis={{ rows: 3 }}>{value}</Paragraph>
        <Button
          size="sm"
          className="feed-management-view-button"
          onClick={() => handleOpenPreview(record)}
        >
          Xem tin
        </Button>
      </Space>
    ),
  };
  const propertyColumn: ColumnsType<IFeedResponse>[number] = {
    title: "Thông tin bất động sản",
    width: 175,
    dataIndex: ["Property", "DisplayPrice"],
    render: (value, record) => {
      const videoUrl = typeof record.Property.Video === "string"
        ? fileServices.mapFromString(record.Property.Video)?.[0]?.url
        : record.Property.Video?.[0]?.url;

      return (
        <Space direction="vertical">
          <Text strong>{record.Property.PropTypeName}</Text>
          <Text>
            Địa chỉ:{" "}
            {`${record.Property.AddressNumber ?? ""} ${record.Property.StreetName}, ${record.Property.WardName}, ${record.Property.DistrictName}`}
          </Text>
          <Text>
            Diện tích:{" "}
            <RenderArea
              area={record.Property.Area}
              length={record.Property.Length}
              width={record.Property.Width}
            />
          </Text>
          <Text>Giá: {FormatNumber(value)}</Text>
          <Space>
            {(record.Property.Images?.length ?? 0) > 0 && (
              <Button
                type="button"
                size="icon-sm"
                className="feed-management-media-button"
                aria-label={`Xem hình ảnh tin ${record.Id}`}
                onClick={() => handleOpenImages(record.Property.Images)}
              >
                <ImageIcon />
              </Button>
            )}
            {videoUrl && (
              <Button
                type="button"
                size="icon-sm"
                className="feed-management-media-button"
                aria-label={`Xem video tin ${record.Id}`}
                onClick={() => handleOpenVideo(videoUrl)}
              >
                <VideoIcon />
              </Button>
            )}
          </Space>
        </Space>
      );
    },
  };
  const linkColumn: ColumnsType<IFeedResponse>[number] = {
    title: "Link bài viết",
    width: 124,
    render: (_, record) => (
      <Link href={detailHref(record.Id)} className="feed-management-link">
        Xem bài viết
      </Link>
    ),
  };
  const authorColumn: ColumnsType<IFeedResponse>[number] = {
    title: layout === "member" ? "Liên hệ" : "Người ra tin",
    width: 135,
    dataIndex: ["Author", "FullName"],
    render: (value, record) => (
      <Space direction="vertical">
        <Text>{value}</Text>
        {record.Author?.Phone && (
          <PhoneBtn
            phone={record.Author.Phone}
            className="feed-management-phone-button"
          />
        )}
      </Space>
    ),
  };
  const dateColumn = (
    title: string,
    dataIndex: "StartDate" | "AcceptDate" | "ExpiredDate",
    width: number,
  ): ColumnsType<IFeedResponse>[number] => ({
    title,
    dataIndex,
    width,
    render: (value, record) => {
      if (!value) return "";
      const date = dayjs(value).format(appConst.DATE_FORMAT);
      return dataIndex === "AcceptDate" && record.AcceptBy ? (
        <Space direction="vertical">
          <Text strong>{date}</Text>
          <Text type="secondary">{record.AcceptBy}</Text>
        </Space>
      ) : (
        <Text type={dataIndex === "ExpiredDate" ? "danger" : undefined}>{date}</Text>
      );
    },
  });
  const startDateColumn = dateColumn("Ngày ra tin", "StartDate", 118);
  const expiredDateColumn = dateColumn("Ngày hết hạn", "ExpiredDate", 124);
  const acceptedDateColumn = {
    ...dateColumn("Ngày duyệt", "AcceptDate", 107),
    key: "AcceptDate",
  };
  const reasonColumn: ColumnsType<IFeedResponse>[number] = {
    title: <span className="feed-reason-heading">Lý do*</span>,
    dataIndex: "ReasonDeny",
    key: "ReasonDeny",
    width: 120,
    render: (value) => <Text className="feed-rejection-reason">{value || "—"}</Text>,
  };

  if (layout === "management") {
    return [
      idColumn,
      // Tin khách hàng ở tab Từ chối/Hủy vẫn phải thấy lý do.
      ...(showReason && status === 3 ? [reasonColumn] : []),
      transactionColumn,
      imageColumn,
      managementContentColumn,
      propertyColumn,
      linkColumn,
      authorColumn,
      startDateColumn,
      acceptedDateColumn,
      expiredDateColumn,
    ];
  }

  if (layout === "member") {
    return [
      idColumn,
      ...(status === 3 ? [reasonColumn] : []),
      transactionColumn,
      managementContentColumn,
      propertyColumn,
      authorColumn,
      startDateColumn,
      expiredDateColumn,
      acceptedDateColumn,
    ];
  }

  const legacyColumns: ColumnsType<IFeedResponse> = [
    {
      ...idColumn,
      render: (value, record) => (
        <Space direction="vertical">
          <Text>{value}</Text>
          <Text type="secondary">{record.ViewCount} lượt xem</Text>
          {record.Status === 3 && (
            <Text type="danger">Lý do: {record.ReasonDeny}</Text>
          )}
        </Space>
      ),
    },
    {
      title: "Tiêu đề",
      width: 200,
      dataIndex: "Title",
      render(value, record) {
        return (
          <Space direction="vertical">
            <Tag color={record.Property.TransType === 1 ? "success" : "blue"}>
              {record.Property.TransTypeName}
            </Tag>
            <Link href={detailHref(record.Id)}>
              <Text>{value}</Text>
            </Link>
          </Space>
        );
      },
    },
    {
      title: "Nội dung",
      width: 300,
      dataIndex: "Title",
      render(value, record) {
        return (
          <Link href={detailHref(record.Id)}>
            <Paragraph ellipsis={{ rows: 2, expandable: true, symbol: "xem thêm" }}>
              {record.Content}
            </Paragraph>
          </Link>
        );
      },
    },
    propertyColumn,
    {
      title: "Liên hệ",
      width: 100,
      dataIndex: ["Author", "FullName"],
      render(value, record) {
        return (
          <Space direction="vertical">
            <Text>{value}</Text>
            {record.Author?.Phone && <PhoneBtn phone={record.Author.Phone} />}
          </Space>
        );
      },
    },
    {
      ...startDateColumn,
      render: (value, record) => (
        <Space direction="vertical">
          {value ? dayjs(value).format(appConst.DATE_FORMAT) : ""}
          <Button onClick={() => handleOpenPreview(record)}>Xem tin</Button>
        </Space>
      ),
    },
    expiredDateColumn,
    {
      ...acceptedDateColumn,
      title: "Ngày duyệt/Từ chối",
      render: (value, record) => (
        <Space direction="vertical">
          {value ? dayjs(value).format(appConst.DATE_FORMAT) : ""}
          <Text>{record.AcceptBy}</Text>
        </Space>
      ),
    },
  ];

  return legacyColumns;
};

export default columns;
