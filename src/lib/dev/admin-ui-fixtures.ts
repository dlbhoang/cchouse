/** Deterministic data for local Figma QA. Never enabled by a browser parameter. */
export const adminUiQaEnabled = (env: { NODE_ENV?: string; ADMIN_UI_QA?: string }) =>
  env.NODE_ENV === "development" && env.ADMIN_UI_QA === "1";

const date = "2026-05-26T08:48:44";
const qaNotification = {
  Status: 0,
  Notification: {
    Id: 2,
    Title: "Thông báo lịch nghỉ lễ 02/09",
    Summary: "",
    Description: "Căn cứ theo Luật lao động nước Cộng hòa Xã hội Chủ nghĩa Việt Nam, Ban Giám đốc Công ty xin trân trọng thông báo đến toàn thể nhân sự lịch nghỉ lễ như sau:",
    Thumbnail: "",
    ReferenceId: "",
    CreatedBy: "Ban Giám đốc",
    CreatedDate: "2026-07-01T10:10:00",
    UpdatedBy: "Ban Giám đốc",
    UpdatedDate: "2026-07-01T10:10:00",
  },
};
const adminNotifications = Array.from({ length: 68 }, (_, index) => {
  const statuses = [
    { Status: 0, StatusName: "Chờ duyệt" },
    { Status: 1, StatusName: "Đã duyệt" },
    { Status: 2, StatusName: "Nháp" },
    { Status: 3, StatusName: "Từ chối" },
  ];
  const titles = [
    "🎉 Thông báo lịch nghỉ lễ 02/09",
    "📢 Cập nhật chính sách và quy trình nội bộ",
    "Thông báo lịch họp toàn công ty",
    "📌 Hướng dẫn tiếp nhận yêu cầu mới",
  ];
  const status = statuses[index % statuses.length];

  return {
    Id: index + 1,
    Code: `NB-KD-${String(index + 1).padStart(2, "0")}`,
    Title: titles[index % titles.length],
    Summary: "Thông báo lịch nghỉ lễ",
    Description: "Thông báo lịch nghỉ lễ đến toàn thể nhân sự.",
    Thumbnail: "",
    AttachFiles: [],
    CategoryName: index % 2 === 0 ? "Kinh doanh" : "Pháp lý",
    ViewCount: 1200,
    CreatedBy: "Phan Tú Mai Khương",
    CreatedByName: "Phan Tú Mai Khương",
    CreatedByRole: "Thư ký",
    CreatedAvatar: "",
    CreatedDate: "2026-08-20T08:48:44",
    UpdatedBy: status.Status === 0 ? "" : "Trần Văn B",
    UpdatedDate: status.Status === 0 ? "" : "2026-08-21T10:00:00",
    ApproverName: status.Status === 0 ? "" : "Trần Văn B",
    ApprovedDate: status.Status === 0 ? "" : "2026-08-21T10:00:00",
    ...status,
  };
});
const addressItem = (Id: number, Name: string, Type: string) => ({
  Id, Name, Type, ShortName: "", RefKey: String(Id), Slug: Name, Images: [], Status: 1,
});
const provinces = ["Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Đồng Nai", "Khánh Hòa", "Cần Thơ", "Lâm Đồng", "Huế"]
  .map((name, index) => addressItem(index + 1, name, index < 3 || index === 5 || index === 7 ? "Thành phố" : "Tỉnh"));
const districts = ["Quận 1", "Quận 3", "Quận 7", "Quận 5", "Quận Phú Nhuận"]
  .map((name, index) => ({ ...addressItem(index + 1, name, ""), ProvinceId: 1, ProvinceName: "Hồ Chí Minh" }));
const wardNames = ["Sài Gòn", "Cầu Ông Lãnh", "Bàn Cờ", "Bình Tây", "Vườn Lài", "Hạnh Thông", "Tân Sơn Hòa"];
const wards = wardNames.map((name, index) => ({
  ...addressItem(index + 1, `Phường ${name}`, "Phường"), ProvinceId: 1, DistrictId: 1,
  ProvinceName: "Hồ Chí Minh", DistrictName: "Quận 1", IsNew: true,
}));
wards.push({ ...addressItem(8, "Phường Cầu Kiệu", "Phường"), ProvinceId: 1, DistrictId: 5,
  ProvinceName: "Hồ Chí Minh", DistrictName: "Quận Phú Nhuận", IsNew: true });
const oldWards = ["Bến Nghé", "Phạm Ngũ Lão", "Đa Kao", "Võ Thị Sáu"].map((name, index) => ({
  ...addressItem(101 + index, `Phường ${name}`, "Phường"), ProvinceId: 1, DistrictId: index === 3 ? 2 : 1,
  ProvinceName: "Hồ Chí Minh", DistrictName: index === 3 ? "Quận 3" : "Quận 1", IsNew: false,
}));
const streets = ["Lê Duẩn", "Đồng Khởi", "Nguyễn Huệ", "Nam Kỳ Khởi Nghĩa", "Hai Bà Trưng", "Mạc Đĩnh Chi", "Pasteur"]
  .map((name, index) => ({ ...addressItem(index + 1, name, "Đường"), ProvinceId: 1, DistrictId: 1, WardId: 1, OldWardId: 101, IsNew: true }));
streets.push({ ...addressItem(8, "Hoa Cau", "Đường"), ProvinceId: 1, DistrictId: 5, WardId: 8, OldWardId: 101, IsNew: true });
const merges = oldWards.map((ward, index) => ({
  Id: index + 1, OldWardId: ward.Id, OldWardName: ward.Name,
  OldDistrictId: ward.DistrictId, OldDistrictName: ward.DistrictName,
  NewWardId: index === 3 ? 3 : 1, NewWardName: index === 3 ? "Bàn Cờ" : "Sài Gòn",
}));

const propertyRows = [
  { Id: 41906, price: 49.5, address: "1", street: "Hoa Cau", ward: "Cầu Kiệu", oldWard: "Phường 7", district: "Phú Nhuận", structure: "1 hầm, trệt, lửng, 4 lầu, sân thượng", area: 105, width: 7, length: 19, location: "Hẻm", direction: "Tây Nam" },
  { Id: 42206, price: 50, address: "76A-76B-78", street: "Nguyễn Cư Trinh", ward: "Bến Thành", oldWard: "Phạm Ngũ Lão", district: "Quận 1", structure: "Trệt, 4 lầu", area: 78.85, width: 8.3, length: 9.5, location: "Mặt tiền", direction: "" },
  { Id: 41782, price: 87, address: "371/5-7", street: "Hai Bà Trưng", ward: "Võ Thị Sáu", oldWard: "Phường 8", district: "Quận 3", structure: "Trệt, lửng, mái che, thang máy", area: 239.6, width: 11.2, length: 22, location: "Hẻm 10m", direction: "Đông Nam" },
  { Id: 43308, price: 280, address: "119", street: "Trần Bình Trọng", ward: "Chợ Quán", oldWard: "Phường 2", district: "Quận 5", structure: "Trệt", area: 630, width: 21, length: 30, location: "Mặt tiền", direction: "Đông Bắc" },
  { Id: 41960, price: 1500, address: "142-144-146-148-150", street: "Lý Tự Trọng", ward: "Bến Thành", oldWard: "Bến Thành", district: "Quận 1", structure: "Trệt, 2 lầu", area: 1440, width: 24, length: 60, location: "Mặt tiền", direction: "" },
];
const properties = Array.from({ length: 68 }, (_, index) => {
  const p = propertyRows[index % propertyRows.length];
  return {
    Id: p.Id + Math.floor(index / propertyRows.length) * 10000, TransType: 1, CustomerType: (index % 4) + 1,
    CustomerTypeName: ["Tiêu dùng", "Môi giới", "Chính chủ", "Đầu tư"][index % 4],
    CustomerName: "Khách hàng mẫu", CustomerPhone: ["0900000000"], IsHidePhone: false,
    UserAdminId: 0, UserAdminName: "Nhân viên mẫu", Price: p.price, PriceVnd: p.price * 1e9,
    PaymentMethod: 1, DisplayPrice: `${p.price} Tỷ`, PricePerSquareMeter: "~ 471 Triệu/m²",
    Images: [], MainImage: { Id: index + 1, Path: "/home.jpg", Name: "Ảnh mẫu" }, Video: index === 0 ? "/images/feed-detail/samples/video.mp4" : "",
    Note: index % 2 === 0 ? "Ghi chú bất động sản mẫu dùng để so sánh UI." : "",
    Commission: "1%", Status: 1, StatusName: "Đang bán", RootId: 0, NoBroker: false,
    FloorArea: index === 0 ? 502.1 : 0, Length: p.length, Width: p.width, Area: p.area, BackSide: 0,
    Furniture: "", Structures: [], Equipments: [], Utils: [], Basement: 0, Floors: 4, Bedroom: 3, Bathroom: 3,
    IsSaved: false, IsMonopoly: false, DisplayStructures: [], DisplayUtilities: [], DisplayEquipments: [],
    CustomDisplayStructures: p.structure, CreatedBy: "Nhân viên mẫu", CreatedDate: date, UpdatedBy: "Nhân viên mẫu", UpdatedDate: date,
    PropAddress: {
      Id: index + 1, PropName: "", ProvinceId: 1, ProvinceName: "Hồ Chí Minh", DistrictId: index === 0 ? 5 : 1, DistrictName: "",
      WardId: index === 0 ? 8 : 1, WardName: `Phường ${p.ward}`, StreetId: index === 0 ? 8 : 1, StreetName: p.street, AddressNumber: p.address,
      OldAddressNumber: "", OldDistrictId: 1, OldWardId: 101, OldStreetId: null,
      OldDistrictName: p.district, OldWardName: p.oldWard.startsWith("Phường") ? p.oldWard : `Phường ${p.oldWard}`, OldStreetName: "",
      PropTypeId: 1, PropTypeName: "Nhà phố", Direction: 1, DirectionName: p.direction,
      Location: 1, LocationName: p.location, LocationFeature: 1,
      LocationFeatureName: p.location.startsWith("Hẻm") ? "Căn góc hẻm" : "",
      ...(index === 0 ? { Lat: 10.8168, Lng: 106.6886 } : {}),
      StreetWidth: 0, DistanceToFont: 0, AlleyTurns: 0, AlleyValues: [], IsOneWay: false,
      LengthLegal: p.length, WidthLegal: p.width, AreaLegal: p.area, BackSideLegal: 0,
      Errors: [], UsageLaw: 1, Laws: [], DisplayLaws: ["Sổ hồng"], StatusUsage: 1, StatusUsageName: "Đang ở",
      DisplayAddress: `${p.address} ${p.street}, Phường ${p.ward}, TP. Hồ Chí Minh`,
    },
  };
});

const projects = Array.from({ length: 68 }, (_, index) => {
  const [Name, AddressNumber, StreetName, NewWardName, WardName, DistrictName, DisplayType, LawName, Investor, SellCount, RentCount] = ([
    ["HaDo Centrosa Garden", "200", "Đường 3/2", "Phường Hòa Hưng", "Phường 12", "Quận 10", "Chung cư / Căn hộ", "Sổ hồng", "Sở Xây dựng TP.HCM", 12, 15],
    ["LANDMARK 1 VINHOMES CENTRAL PARK", "208", "Nguyễn Hữu Cảnh", "Phường Thạnh Mỹ Tây", "Phường 22", "Quận Bình Thạnh", "Chung cư / Căn hộ", "Sổ hồng", "Vingroup", 12, 5],
    ["Chung cư Tây Thạnh", "402 Lô E", "Đường C4", "Phường Tây Thạnh", "Phường Tây Thạnh", "Quận Tân Phú", "Chung cư / Căn hộ", "Sổ hồng", "Công ty CPĐT Tây Thạnh", 0, 0],
    ["KINGSTON RESIDENCE PHÚ NHUẬN", "223", "Hoàng Văn Thụ", "Phường Đức Nhuận", "Phường 8", "Quận Phú Nhuận", "Khu phức hợp", "Sổ hồng", "Novaland", 4, 2],
    ["CAO ỐC PHÚ HOÀNG ANH", "Phân khu số 9", "Nguyễn Hữu Thọ", undefined, "Xã Phước Kiển", "Huyện Nhà Bè", "Chung cư / Căn hộ", "", "", 2, 0],
  ] as const)[index % 5];
  return {
    Id: index + 1, Name, AddressNumber, StreetName, NewWardName, WardName, DistrictName, ProvinceName: "Hồ Chí Minh",
    NewProvinceName: NewWardName && "Hồ Chí Minh", ProvinceId: 1, DistrictId: 1, WardId: 101, StreetId: 1, Types: [3], DisplayTypes: [DisplayType],
    LawName, Investor, SellCount, RentCount, Law: LawName ? 1 : null, Status: (index % 2) + 1, Location: 2, IsOneWay: index % 2 === 1, Area: 26339,
    Description: "Dự án mẫu nằm gần trung tâm.\n\nPhía Đông: tiếp giáp sông.\nPhía Tây: giáp trục đường chính.", Dimension: "4 block, mỗi block 20 tầng",
    Utilities: [1], DisplayUtilities: ["Sân vườn", "Bãi đậu xe"], DisplayAddress: `${AddressNumber} ${StreetName}, ${WardName}, ${DistrictName}, Hồ Chí Minh`,
    InvestorContacts: index % 5 === 1 ? ["Anh Duy - 0900000001", "Anh Duy - 0900000002", "Chị Minh - 0900000003"] : Investor ? [Investor] : [],
    CreatedBy: "Nhân viên mẫu", CreatedDate: date, ...(index % 5 === 1 ? { Lat: 10.794512, Lng: 106.721934, PlaceId: "osm:pin" } : {}),
    Images: ["photo-1.png", "photo-2.png", "photo-3.png"].map((file) => `/images/feed-detail/samples/${file}`), LawImages: [], Video: "/images/feed-detail/samples/video.mp4",
  };
});

const units = Array.from({ length: 68 }, (_, index) => {
  const [Code, DisplayPrice, Block, FloorNumber, Area, Bedroom, Bathroom, DirectionName, TypeName] = ([
    ["I4-30.05", "12 Tỷ", "IRIS4-I4", "30", 78.2, 2, 2, "Tây Nam", "Tiêu dùng"],
    ["K03-11", "4.25 Tỷ", "1", "3", 40, undefined, undefined, "Nam", "Đầu tư"],
    ["20.04", "14 Tỷ", "IRIS 3-I3", "20", 99.6, 2, 3, "Tây Nam", "Môi giới"],
    ["606", "5.5 Tỷ", "1", "7", 41.64, undefined, undefined, "", "Đại diện"],
    ["20.1", "9.5 Tỷ", "A", "20", 129.2, 4, 4, "Tây Nam", "Ngân hàng"],
  ] as const)[index % 5];
  return {
    Id: index + 1, Code, Block, FloorNumber, Area, Bedroom, Bathroom, DirectionName, TransType: 1, Status: 1, StatusName: "Đang bán",
    ApartmentUnitType: (index % 3) + 1, ApartmentUnitTypeName: ["Chung cư / Căn hộ", "Duplex", "Penthouse"][index % 3], Note: index % 2 ? "" : "Ghi chú mẫu", UserAdminId: 1,
    MainImage: { Path: "/images/feed-detail/samples/photo-1.png" }, Apartment: projects[index % 5], CreatedBy: "Nhân viên mẫu", CreatedDate: date,
    Contact: { Name: "Khách hàng mẫu", Phone: ["0900000000"], DisplayPrice, Price: parseFloat(DisplayPrice), PaymentMethod: 1, TypeName, IsHidePhone: false, NoBroker: index % 5 === 4 },
  };
});

const newsTypes = ["Phong thủy", "Thiết kế - Nội thất", "Bất động sản", "Tài chính", "Pháp lý nhà đất"]
  .map((Name, index) => ({ Id: index + 1, Name, NewsCount: [11, 215, 21, 3, 0][index] }));
const news = Array.from({ length: 68 }, (_, index) => ({
  Id: 451341 + index, NewsTypeId: (index % 5) + 1,
  Title: "Hạ Tầng Giao Thông Hiện Đại Góp Phần Định Hình Diện Mạo Đô Thị",
  Summary: "Nội dung mẫu dùng để đối chiếu các thành phần giao diện.", Content: "<p>Nội dung bài viết mẫu để kiểm tra trình soạn thảo.</p>",
  Thumbnail: "/home.jpg", Source: index % 2 ? "https://example.com" : "", SourceType: index % 2 ? "share" : "write",
  Status: index % 3 === 0 ? 2 : 1, StatusName: index % 3 === 0 ? "Chờ duyệt" : "Đã duyệt",
  ViewCount: 234, CreatedBy: "Phạm Văn Anh", CreatedDate: date, UpdatedDate: date,
  ApprovedBy: index % 3 === 0 ? undefined : "Phạm Văn Anh", ApprovedDate: index % 3 === 0 ? undefined : date,
}));

const enumList = {
  "UserWebsiteStatus": [
    {
      "Value": 1,
      "Name": "Chưa xác thực"
    },
    {
      "Value": 2,
      "Name": "Chờ duyệt"
    },
    {
      "Value": 3,
      "Name": "Đã xác thực"
    }
  ],
  "UserWebsiteType": [
    {
      "Value": 0,
      "Name": "Cá nhân"
    },
    {
      "Value": 1,
      "Name": "Môi giới"
    },
    {
      "Value": 99,
      "Name": "Nhân viên công ty"
    }
  ],
  "UserStatus": [
    {
      "Value": 0,
      "Name": "Tạm khoá"
    },
    {
      "Value": 1,
      "Name": "Hoạt động"
    },
    {
      "Value": 2,
      "Name": "Đã nghỉ"
    },
    {
      "Value": 3,
      "Name": "Chờ duyệt"
    },
    {
      "Value": 4,
      "Name": "Từ chối"
    }
  ],
  "MobileNetwork": [
    {
      "Value": 1,
      "Name": "Viettel"
    },
    {
      "Value": 2,
      "Name": "Vinaphone"
    },
    {
      "Value": 3,
      "Name": "MobiFone"
    },
    {
      "Value": 4,
      "Name": "Vietnamobile"
    },
    {
      "Value": 5,
      "Name": "Gmobile(Beeline)"
    }
  ],
  "Structures": [
    {
      "Value": 0,
      "Name": "Ống"
    },
    {
      "Value": 1,
      "Name": "Sân thượng"
    },
    {
      "Value": 2,
      "Name": "Mái che thang"
    },
    {
      "Value": 3,
      "Name": "Tầng áp mái"
    }
  ],
  "Errors": [
    {
      "Value": 1,
      "Name": "Cống"
    },
    {
      "Value": 2,
      "Name": "Cột điện"
    },
    {
      "Value": 3,
      "Name": "Bồn điện"
    },
    {
      "Value": 4,
      "Name": "Lưới điện cao thế"
    },
    {
      "Value": 5,
      "Name": "Cây xanh"
    },
    {
      "Value": 6,
      "Name": "Hẻm đâm"
    },
    {
      "Value": 7,
      "Name": "Đường đâm"
    },
    {
      "Value": 8,
      "Name": "Tóp hậu"
    },
    {
      "Value": 9,
      "Name": "Gần nhà thờ"
    },
    {
      "Value": 10,
      "Name": "Gần trại hòm"
    },
    {
      "Value": 11,
      "Name": "Gần chùa"
    },
    {
      "Value": 12,
      "Name": "Cầu vượt"
    },
    {
      "Value": 13,
      "Name": "Quy hoạch vòng xoay"
    },
    {
      "Value": 14,
      "Name": "Quy hoạch tổng hợp"
    },
    {
      "Value": 15,
      "Name": "Dính đường dự phóng"
    }
  ],
  "Root": [
    {
      "Value": 1,
      "Name": "Thị trường"
    },
    {
      "Value": 2,
      "Name": "Nguồn kín"
    },
    {
      "Value": 3,
      "Name": "Độc quyền"
    }
  ],
  "StatusUsage": [
    {
      "Value": 1,
      "Name": "Đang ở"
    },
    {
      "Value": 2,
      "Name": "Để trống"
    },
    {
      "Value": 3,
      "Name": "Đang cho thuê"
    },
    {
      "Value": 4,
      "Name": "Cần cho thuê"
    },
    {
      "Value": 5,
      "Name": "Tự kinh doanh"
    },
    {
      "Value": 6,
      "Name": "Vừa ở vừa cho thuê"
    }
  ],
  "TransStatus": [
    {
      "Value": 1,
      "Name": "Đang bán"
    },
    {
      "Value": 2,
      "Name": "Đã giao dịch"
    },
    {
      "Value": 3,
      "Name": "Tạm ngưng"
    },
    {
      "Value": 4,
      "Name": "Chưa xác minh"
    },
    {
      "Value": 5,
      "Name": "Không bán"
    },
    {
      "Value": 7,
      "Name": "Chờ xoá"
    }
  ],
  "Law": [
    {
      "Value": 1,
      "Name": "Sổ hồng"
    },
    {
      "Value": 2,
      "Name": "Sổ đỏ"
    },
    {
      "Value": 3,
      "Name": "Sổ trắng"
    },
    {
      "Value": 4,
      "Name": "Tranh chấp"
    },
    {
      "Value": 6,
      "Name": "Thừa kế"
    },
    {
      "Value": 7,
      "Name": "Chưa hoàn công"
    },
    {
      "Value": 8,
      "Name": "Thế chấp ngân hàng"
    },
    {
      "Value": 9,
      "Name": "Đất 50 năm"
    },
    {
      "Value": 10,
      "Name": "Đất sản xuất kinh doanh"
    },
    {
      "Value": 11,
      "Name": "Đất giáo dục"
    },
    {
      "Value": 13,
      "Name": "TS Phát mãi"
    },
    {
      "Value": 14,
      "Name": "Nhà nhiều sổ"
    },
    {
      "Value": 17,
      "Name": "Chưa có Sổ"
    },
    {
      "Value": 18,
      "Name": "Đang làm Sổ"
    },
    {
      "Value": 19,
      "Name": "Thi hành án"
    },
    {
      "Value": 20,
      "Name": "Đang làm hoàn công (sổ hồng)"
    }
  ],
  "StatusBase": [
    {
      "Value": 0,
      "Name": "Chờ xử lý"
    },
    {
      "Value": 1,
      "Name": "Đang hiển thị"
    },
    {
      "Value": 2,
      "Name": "Hết hiệu lực"
    },
    {
      "Value": 3,
      "Name": "Từ chối/Hủy"
    },
    {
      "Value": 4,
      "Name": "Tạm ẩn/Tạm ngưng"
    },
    {
      "Value": 5,
      "Name": "Đã giao dịch"
    }
  ],
  "NewsStatus": [
    {
      "Value": 0,
      "Name": "Đã ẩn"
    },
    {
      "Value": 1,
      "Name": "Đang hiển thị"
    },
    {
      "Value": 2,
      "Name": "Chờ duyệt"
    },
    {
      "Value": 3,
      "Name": "Từ chối"
    },
    {
      "Value": 4,
      "Name": "Hết hạn"
    }
  ],
  "CustomerType": [
    {
      "Value": 1,
      "Name": "Môi giới"
    },
    {
      "Value": 2,
      "Name": "Đầu tư"
    },
    {
      "Value": 3,
      "Name": "Tiêu dùng"
    },
    {
      "Value": 4,
      "Name": "Đại diện"
    },
    {
      "Value": 5,
      "Name": "Tài sản công ty"
    },
    {
      "Value": 6,
      "Name": "Đấu giá"
    },
    {
      "Value": 7,
      "Name": "Tìm chủ"
    },
    {
      "Value": 8,
      "Name": "Nhân viên công ty"
    },
    {
      "Value": 9,
      "Name": "Công ty bất động sản"
    },
    {
      "Value": 10,
      "Name": "Ngân hàng"
    },
    {
      "Value": 11,
      "Name": "Toà án"
    }
  ],
  "PaymentMethod": [
    {
      "Value": 1,
      "Name": "Tỷ"
    },
    {
      "Value": 2,
      "Name": "Triệu"
    },
    {
      "Value": 3,
      "Name": "Triệu USD"
    },
    {
      "Value": 4,
      "Name": "USD"
    }
  ],
  "Utilities": [
    {
      "Value": 1,
      "Name": "Hồ bơi"
    },
    {
      "Value": 2,
      "Name": "Phòng Gym"
    },
    {
      "Value": 3,
      "Name": "Sân vườn"
    },
    {
      "Value": 4,
      "Name": "Rooftop Bar"
    },
    {
      "Value": 5,
      "Name": "Spa massage"
    },
    {
      "Value": 6,
      "Name": "Bãi đậu xe"
    }
  ],
  "Equipments": [
    {
      "Value": 1,
      "Name": "Thang máy"
    },
    {
      "Value": 2,
      "Name": "Hệ thống PCCC"
    },
    {
      "Value": 3,
      "Name": "Tầng kỹ thuật"
    },
    {
      "Value": 4,
      "Name": "Máy năng lượng mặt trời"
    },
    {
      "Value": 5,
      "Name": "Máy lạnh trung tâm"
    },
    {
      "Value": 6,
      "Name": "Máy lạnh"
    },
    {
      "Value": 7,
      "Name": "Thiết bị PCCC"
    }
  ],
  "LocationFeature": [
    {
      "Value": 1,
      "Name": "Căn góc MT"
    },
    {
      "Value": 2,
      "Name": "Căn góc hẻm"
    },
    {
      "Value": 3,
      "Name": "Có hẻm sau"
    },
    {
      "Value": 4,
      "Name": "Có MT sau"
    },
    {
      "Value": 5,
      "Name": "View sông"
    },
    {
      "Value": 6,
      "Name": "Khu compound"
    }
  ],
  "Location": [
    {
      "Value": 1,
      "Name": "Mặt tiền"
    },
    {
      "Value": 2,
      "Name": "Hẻm"
    }
  ],
  "Literacy": [
    {
      "Value": -1,
      "Name": "THCS"
    },
    {
      "Value": 0,
      "Name": "THPT"
    },
    {
      "Value": 1,
      "Name": "Trung cấp"
    },
    {
      "Value": 2,
      "Name": "Cao đẳng"
    },
    {
      "Value": 3,
      "Name": "Đại học"
    },
    {
      "Value": 4,
      "Name": "Thạc sĩ"
    }
  ],
  "Sex": [
    {
      "Value": 1,
      "Name": "Nam"
    },
    {
      "Value": 2,
      "Name": "Nữ"
    },
    {
      "Value": 3,
      "Name": "Khác"
    }
  ],
  "Direction": [
    {
      "Value": 1,
      "Name": "Đông"
    },
    {
      "Value": 2,
      "Name": "Tây"
    },
    {
      "Value": 3,
      "Name": "Nam"
    },
    {
      "Value": 4,
      "Name": "Bắc"
    },
    {
      "Value": 5,
      "Name": "Đông Bắc"
    },
    {
      "Value": 6,
      "Name": "Đông Nam"
    },
    {
      "Value": 7,
      "Name": "Tây Bắc"
    },
    {
      "Value": 8,
      "Name": "Tây Nam"
    }
  ],
  "SubAddresses": [
    {
      "Value": 0,
      "Name": "Bên trái"
    },
    {
      "Value": 1,
      "Name": "Bên phải"
    },
    {
      "Value": 2,
      "Name": "Phía trước"
    },
    {
      "Value": 3,
      "Name": "Phía sau"
    },
    {
      "Value": 4,
      "Name": "1 phần"
    },
    {
      "Value": 5,
      "Name": "Bis"
    },
    {
      "Value": 6,
      "Name": "phải, trước"
    },
    {
      "Value": 7,
      "Name": "phải, sau"
    },
    {
      "Value": 8,
      "Name": "Lô A"
    },
    {
      "Value": 9,
      "Name": "Lô B"
    },
    {
      "Value": 10,
      "Name": "Lô C"
    },
    {
      "Value": 11,
      "Name": "Lô D"
    },
    {
      "Value": 12,
      "Name": "Lô E"
    }
  ],
  "RequimentStatus": [
    {
      "Value": 0,
      "Name": "Tìm mua"
    },
    {
      "Value": 1,
      "Name": "Tìm thuê"
    },
    {
      "Value": 2,
      "Name": "Tạm ngưng"
    },
    {
      "Value": 3,
      "Name": "Hết nhu cầu"
    }
  ],
  "UsageLaw": [
    {
      "Value": 0,
      "Name": "Đất ở tại đô thị"
    },
    {
      "Value": 1,
      "Name": "Trồng trọt, chăn nuôi"
    }
  ],
  "ReportSpamsType": [
    {
      "Value": 1,
      "Name": "Địa chỉ bất động sản"
    },
    {
      "Value": 2,
      "Name": "Các thông tin về giá: diện tích, mô tả..."
    },
    {
      "Value": 3,
      "Name": "Ảnh"
    },
    {
      "Value": 4,
      "Name": "Trùng với tin rao khác"
    },
    {
      "Value": 5,
      "Name": "Không liên lạc được"
    },
    {
      "Value": 6,
      "Name": "Tin không có thật"
    },
    {
      "Value": 7,
      "Name": "Bất động sản đã bán"
    }
  ],
  "BasicDemand": [
    {
      "Value": 0,
      "Name": "Mua nhà"
    },
    {
      "Value": 1,
      "Name": "Thuê nhà"
    },
    {
      "Value": 2,
      "Name": "Tư vấn pháp lý"
    },
    {
      "Value": 3,
      "Name": "Đăng tin"
    },
    {
      "Value": 4,
      "Name": "Tìm hiểu về bất động sản"
    },
    {
      "Value": 5,
      "Name": "Xem tin tức"
    }
  ],
  "ApartmentUnitType": [
    {
      "Value": 1,
      "Name": "Chung cư / Căn hộ"
    },
    {
      "Value": 2,
      "Name": "Duplex"
    },
    {
      "Value": 3,
      "Name": "Penthouse"
    },
    {
      "Value": 4,
      "Name": "Shophouse"
    },
    {
      "Value": 5,
      "Name": "Nhà phố"
    },
    {
      "Value": 6,
      "Name": "Biệt thự"
    },
    {
      "Value": 7,
      "Name": "Studio"
    },
    {
      "Value": 8,
      "Name": "Condotel"
    },
    {
      "Value": 9,
      "Name": "Căn hộ dịch vụ (mini)"
    },
    {
      "Value": 10,
      "Name": "Tập thể / cư xá"
    }
  ],
  "Purpose": []
};

const roles = [
  { Id: 1, Code: "ADMIN", Name: "Quản trị viên", Permission: 0 },
  { Id: 2, Code: "MANAGER", Name: "Quản lý", Permission: 0 },
  { Id: 3, Code: "NVKD", Name: "Nhân viên kinh doanh", Permission: 0 },
  { Id: 4, Code: "HC", Name: "Nhân viên hành chính", Permission: 0 },
];
const branches = Array.from({ length: 68 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");
  return {
    Id: index + 1,
    Code: `CN${number}`,
    Name: `Chi nhánh mẫu ${number}`,
    CreatedDate: `2026-01-${String((index % 28) + 1).padStart(2, "0")}T00:00:00Z`,
    NumberOfUsers: (index * 7) % 46,
    ContactPosition: ["QA - Quản lý", "QA - Điều phối", "QA - Hành chính"][index % 3],
    Address: {
      ProvinceId: 1,
      ProvinceName: "Tỉnh/thành mẫu",
      DistrictId: 1,
      DistrictName: "Quận/huyện mẫu",
      WardId: 1,
      WardName: "Phường/xã mẫu",
      StreetId: 1,
      StreetName: "Đường mẫu",
      AddressNumber: `${index + 1}`,
      DisplayAddress: `Địa chỉ mẫu ${number}`,
    },
    Contact: {
      Name: `Người phụ trách mẫu ${number}`,
      Phone: "0000000000",
      Email: `branch${number}@example.test`,
    },
  };
});
const staff = Array.from({ length: 12 }, (_, index) => ({
  Id: 9001 + index, Code: `MOCK${String(index + 1).padStart(3, "0")}`,
  Name: `Nhân viên mẫu ${String(index + 1).padStart(2, "0")}`,
  Email: `staff${index + 1}@example.test`, Phone: "0900000000", CompanyPhone: "0900000000",
  Avatar: "", Sex: index % 2 + 1, DateOfBirth: "1995-06-15", Address: "Địa chỉ thường trú mẫu", TempAddress: "Địa chỉ tạm trú mẫu",
  BranchId: index % 2 + 1, BranchName: branches[index % 2].Name,
  RoleId: index === 0 ? 2 : 3, RoleName: index === 0 ? "Quản lý" : "Nhân viên kinh doanh",
  Status: 1, StatusName: "Hoạt động", ManagedBy: 9001, ManagerName: "Nhân viên mẫu 01",
  Department: "Kinh doanh", PracticeCertificateCode: `MOCK-CC-${index + 1}`, MaritalStatus: "Độc thân", TravelBenefit: index % 2 === 0,
  Literacy: 1, Insurrance: true, Salary: 10000000, Commission: 1, IdentityImages: [], Images: [],
  CreatedDate: date, CreatedBy: "Quản trị viên mẫu", Note: "Hồ sơ nhân sự mẫu", Rank: 1,
  UserAccess: { TransTypes: [1, 2], Locations: [1], DistrictIds: [1], DistrictRentIds: [1], WardIds: [1], DateStart: "2026-01-01", TimeFrom: "08:00", TimeTo: "17:00", WorkWeekend: [6], PriceFrm: 0, PriceTo: 100, PriceRentFrm: 0, PriceRentTo: 100, BlockProperty: false },
}));
const documents = Array.from({ length: 12 }, (_, index) => ({
  Id: 8001 + index, Code: `VB${String(index + 1).padStart(2, "0")}`, DocumentTypeId: index % 2 + 1,
  Name: ["HỢP ĐỒNG DỊCH VỤ MÔI GIỚI NHÀ THUÊ", "HỢP ĐỒNG THUÊ NHÀ NGUYÊN CĂN", "HỢP ĐỒNG HỢP TÁC KINH DOANH"][index % 3],
  Note: "Văn bản mẫu để đối chiếu giao diện", PageCount: 3 + index % 3,
  CreatedBy: staff[index % staff.length].Name, CreatedDate: date,
  Status: index % 3 + 1, StatusName: ["Đã duyệt", "Chờ duyệt", "Từ chối"][index % 3],
  ApprovedBy: index % 3 === 0 ? "Quản trị viên mẫu" : "", ApprovedDate: index % 3 === 0 ? date : null,
  PdfFile: "", DocFile: "",
}));
const histories = Array.from({ length: 5 }, (_, index) => ({
  Id: index + 1, ActionDate: `2026-05-${26 - index}T09:30:00`, UserAdmin: staff[index],
  HistoryDetails: [{ Id: index + 1, ColumnName: "Note", ColumnNameVietnamese: "Ghi chú", OldValue: "Ghi chú trước đó", NewValue: `Nội dung ghi chú mẫu ${index + 1} để kiểm tra lịch sử bất động sản.` }],
}));

const feeds = properties.slice(0, 12).map((property, index) => ({
  Id: 7001 + index, Title: `Tin đăng mẫu ${index + 1} — Nhà phố ${property.Width}x${property.Length}m`,
  Content: index === 1 ? "" : Array.from({ length: index === 0 ? 10 : 3 }, (_, line) =>
    `Thông tin mẫu ${line + 1}: Nhà phố có không gian thoáng, thuận tiện đi lại và sinh hoạt.`).join("\n"),
  Status: index % 4, StatusName: ["Chờ xử lý", "Đang hiển thị", "Hết hiệu lực", "Từ chối/Hủy"][index % 4],
  Days: 30, StartDate: date, ExpiredDate: "2026-06-25T08:48:44", AutoRenew: 0, IsCompanyPhone: false,
  FeedPricingTitle: "Tin thường", PostCount: index % 3 + 1,
  ViewCount: 120 + index, ReasonDeny: index % 4 === 3 ? "Vui lòng bổ sung thông tin bất động sản." : "",
  Author: { RoleName: "Nhân viên kinh doanh", HasPracticeCertificate: index % 2 === 0, Id: staff[index].Id, Type: 1, TypeName: "Nhân viên", Avatar: "", FullName: staff[index].Name,
    Email: staff[index].Email, Phone: staff[index].Phone, Gender: 1, IsAdmin: true },
  Property: { ...property, ...property.PropAddress, ...(index === 0 ? {Lat: 10.8168, Lng: 106.6886} : {}), Id: 7001 + index, RefPropId: property.Id,
    TransTypeName: "Mua bán", PaymentMethodName: "Tỷ", FullPrice: property.PriceVnd,
    HiddenPrice: false, IsCorner: false, ShowAddressNumber: true, Laws: 1, Images: ["/home.jpg"],
    ...(index === 0 ? { Furniture: "Nội thất cơ bản", Utils: [1], Equipments: [1], IsCorner: true, Location: 2,
      Images: [1, 2, 3].map(number => `/images/feed-detail/samples/photo-${number}.png`), Video: "/images/feed-detail/samples/video.mp4" } : {}),
  },
}));

const feedReports = feeds.slice(0, 6).map((feed, index) => ({
  Id: 6001 + index, FeedId: feed.Id, SpamTypes: [3], SpamTypeNames: ["Ảnh"],
  Descriptions: `Báo cáo mẫu ${index + 1}: cần kiểm tra lại hình ảnh tin đăng.`,
  ReporterName: staff[index].Name, ReporterPhone: staff[index].Phone, ReporterEmail: staff[index].Email,
  Status: index % 2, StatusName: index % 2 ? "Đã xử lý" : "Chờ xử lý", Note: "", CreatedDate: date,
}));

const agencies = [{
  WardId: 1, WardName: "Sài Gòn", WardType: "phường", UBNDAddress: "45 Lê Duẩn", MergedFrom: ["Bến Nghé (Q1)"],
  Agencies: {
    "Văn phòng công chứng": [
      { name: "Văn phòng Công chứng số 1", address: "97 Pasteur, Phường Sài Gòn, TP. Hồ Chí Minh", status: "active", updatedAt: "2026-07-03" },
      { name: "Văn phòng công chứng Bến Thành", address: "99 - 101 Nguyễn Công Trứ, Phường Sài Gòn, TP. Hồ Chí Minh", status: "active", updatedAt: "2026-07-03" },
      { name: "Văn phòng công chứng số 6", address: "123 Hai Bà Trưng, Phường Sài Gòn, TP. Hồ Chí Minh", status: "hidden", updatedAt: "2026-07-03" },
    ],
    "Văn phòng đất đai": [{ name: "Văn phòng đất đai mẫu 1", address: "Địa chỉ mẫu — Phường Sài Gòn, TP. Hồ Chí Minh", status: "active", updatedAt: "2026-07-03" }], "Chi cục thuế": [], "Ủy ban nhân dân phường": [], "Tòa án": [], "Sở tư pháp": [], "Thừa phát lại": [],
  },
}];

const list = (data: unknown[], totalRow = data.length) => ({ data, totalRow, message: "Dữ liệu mẫu — local UI QA", status: 200 });

/** null means this endpoint continues through the existing API proxy. */
export function getAdminUiFixture(path: string, query: URLSearchParams): unknown | null {
  const route = path.toLowerCase();
  const empty = [...query.values()].some((value) => value.includes("__empty__"));
  const page = <T,>(rows: T[], total = rows.length) => {
    if (empty) return list([]);
    const size = Math.max(1, Math.min(10000, Number(query.get("pageSize")) || 10));
    const index = Math.max(1, Number(query.get("pageIndex")) || 1);
    return list(rows.slice((index - 1) * size, index * size), total);
  };
  if (route === "utils/enumlist") return { data: enumList };
  if (route === "images") return list(["photo-1.png", "photo-2.png", "photo-3.png"].map((file, index) => ({
    Id: index + 1, Path: `/images/feed-detail/samples/${file}`, FileName: file,
    CreatedBy: "Nhân viên mẫu", CreatedDate: date, BlobName: "",
  })));
  if (route === "role") return list(roles);
  if (route === "branch") {
    const search = (query.get("search") ?? query.get("Search") ?? "").trim().toLowerCase();
    const branchId = Number(query.get("BranchId"));
    const contactName = query.get("ContactName");
    const contactPosition = query.get("ContactPosition");
    const rows = branches.filter((branch) =>
      (!search || `${branch.Code} ${branch.Name}`.toLowerCase().includes(search)) &&
      (!query.has("BranchId") || branch.Id === branchId) &&
      (!contactName || branch.Contact.Name === contactName) &&
      (!contactPosition || branch.ContactPosition === contactPosition)
    );
    return query.has("pageIndex") || query.has("pageSize") || Boolean(search)
      ? page(rows)
      : list(rows);
  }
  if (route === "branch/filter-options") {
    return {
      data: {
        Branches: branches.map(({ Id, Name }) => ({ Id, Name })),
        Contacts: [...new Set(branches.map((branch) => branch.Contact.Name))].sort(),
        Positions: [...new Set(branches.map((branch) => branch.ContactPosition))].sort(),
      },
      message: "Dữ liệu mẫu — local UI QA",
      status: 200,
    };
  }
  if (["lookup/user-admin", "useradmin/getuseradminpublic", "useradmin/getlistmanager", "me/managed-users"].includes(route)) return list(staff);
  if (route === "useradmin") {
    const branchId = Number(query.get("BranchId"));
    const rows = Number.isInteger(branchId) && branchId > 0
      ? staff.filter((member) => member.BranchId === branchId)
      : staff;
    return page(rows);
  }
  if (/^useradmin\/\d+$/.test(route)) return { data: staff.find((row) => row.Id === Number(route.split("/")[1])) ?? staff[0] };
  if (route === "document") return page(documents);
  if (route === "documenttype") return list([{ Id: 1, Name: "Hợp đồng thuê" }, { Id: 2, Name: "Hợp đồng bán" }]);
  if (/^document\/\d+$/.test(route)) return { data: documents.find((row) => row.Id === Number(route.split("/")[1])) ?? documents[0] };
  if (route === "history") return list(histories);
  if (route === "v1.0/feedreport" || route === "v1.0/feedreport/count") {
    const status = query.get("Status");
    const rows = status === null || status === "" ? feedReports : feedReports.filter(row => row.Status === Number(status));
    return route.endsWith("/count") ? { data: empty ? 0 : rows.length } : page(rows);
  }
  if (route === "v1.0/feedreport/countstatus") return list([0, 1].map(Id => ({ Id, Name: Id ? "Đã xử lý" : "Chờ xử lý", Count: empty ? 0 : feedReports.filter(row => row.Status === Id).length })));
  if (["feedadmin", "feedadmin/feedwebsite"].includes(route)) {
    const status = query.get("Status");
    return page(status === null || status === "" ? feeds : feeds.filter((row) => row.Status === Number(status)));
  }
  if (["feedadmin/countstatus", "feedadmin/countstatuswebsite"].includes(route)) {
    const authorId = query.get(route.endsWith("website") ? "UserId" : "UserAdminId");
    const rows = authorId === null ? feeds : feeds.filter(row => row.Author.Id === Number(authorId));
    return list(enumList.StatusBase.map(status => ({ Id: status.Value, Count: empty ? 0 : rows.filter(row => row.Status === status.Value).length })));
  }
  if (/^feedadmin\/\d+$/.test(route)) return { data: feeds.find((row) => row.Id === Number(route.split("/")[1])) ?? feeds[0] };
  if (route === "proptype") return list(["Nhà phố", "Biệt thự", "Chung cư", "Nhà hàng", "Tòa nhà", "Khách sạn", "Đất dự án", "Đất trống", "Kho xưởng", "Bệnh viện", "Trường học"].map((Name, index) => ({ Id: index + 1, Name, IsActive: true })));
  if (route === "sim") return list([{ Id: 1, Phone: "0900000000", Name: "Số điện thoại mẫu", Status: 1 }]);
  if (route === "utils/config") return { data: { DateForCountOldProp: 90, RuleUrl: "" } };
  if (route === "me/countunreadnoti") return { data: empty ? 0 : 1 };
  if (route === "me/notifications") return page(empty ? [] : [qaNotification], 1);
  if (route === "noti") {
    let rows = adminNotifications;
    const search = query.get("search")?.toLowerCase();
    const status = query.get("Status");
    const category = query.get("CategoryName");
    if (search) rows = rows.filter((row) => `${row.Code} ${row.Title}`.toLowerCase().includes(search));
    if (status !== null && status !== "") rows = rows.filter((row) => row.Status === Number(status));
    if (category) rows = rows.filter((row) => row.CategoryName === category);
    return page(rows);
  }
  if (/^noti\/\d+$/.test(route)) {
    return { data: adminNotifications.find((row) => row.Id === Number(route.split("/")[1])) ?? adminNotifications[0] };
  }
  if (["property/countold", "me/countoldprop"].includes(route)) return { data: 0 };
  if (route.startsWith("me/")) return list([]);
  if (route === "property") {
    const search = query.get("search") ?? query.get("Search");
    return search === "0900000000" ? page(properties.slice(0, 3), 3) : page(properties, 68);
  }
  if (route === "property/meta") return { data: { Title: "Quản lý nhà bán" } };
  if (route === "customer") {
    const search = (query.get("search") ?? "").replace(/\D/g, "");
    const customer = { Id: 1, Name: "Khách hàng mẫu", Phone: ["0900000000"] };
    const matches = customer.Phone.some((phone) => phone.replace(/\D/g, "").includes(search));
    return page(search && matches ? [customer] : []);
  }
  if (route === "property/checkaddress") {
    const matches = query.get("DistrictId") === "5" && query.get("WardId") === "8"
      && query.get("StreetId") === "8" && query.get("AddressNumber")?.trim() === "1";
    const property = properties[0];
    return { data: { Duplicate: matches ? [{ Id: property.Id, AddressNumber: "1", StreetName: "Hoa Cau",
      WardName: "Phường Cầu Kiệu", DistrictName: "Quận Phú Nhuận", CreatedBy: property.CreatedBy,
      Area: property.Area, Width: property.Width, Length: property.Length }] : [], OppositeTransType: [] } };
  }
  if (/^property\/\d+\/access-info$/.test(route)) {
    const property = properties.find((p) => p.Id === Number(route.split("/")[1]));
    return { data: { IsAllowed: Boolean(property), Prop: property && { Id: property.Id, TransType: property.TransType } } };
  }
  if (/^property\/\d+$/.test(route)) return { data: properties.find((p) => p.Id === Number(route.split("/")[1])) ?? properties[0] };
  if (route === "apartmentunit") {
    const types = query.get("UnitTypeIds")?.split(",").filter(Boolean);
    return page(types?.length ? units.filter((row) => types.includes(String(row.ApartmentUnitType))) : units);
  }
  if (/^apartmentunit\/\d+$/.test(route)) return { data: units[Number(route.split("/")[1]) - 1] };
  if (route === "holidayschedule") return list(empty ? [] : [
    { Id: 1, Name: "Lễ Quốc khánh 2/9", StartDate: "2026-09-01T00:00:00", EndDate: "2026-09-02T00:00:00", HolidayType: "Nghỉ lễ", IsActive: true },
    { Id: 2, Name: "Tết Dương lịch", StartDate: "2027-01-01T00:00:00", EndDate: null, HolidayType: "Nghỉ Tết", IsActive: true },
    { Id: 3, Name: "Tết Nguyên đán", StartDate: "2027-02-05T00:00:00", EndDate: "2027-02-11T00:00:00", HolidayType: "Nghỉ Tết", IsActive: false },
  ].map((row) => ({
    ...row, ReminderContent: "Bàn giao hồ sơ đang xử lý.\nYêu cầu gửi trong kỳ nghỉ sẽ được xử lý từ ngày đi làm lại.", ReminderDays: [30, 15, 7, 1],
    ResponsibleUserId: staff[0].Id, ResponsibleUserName: staff[0].Name, DocumentId: null, IsHandled: false, Note: "", SentReminderCount: 0,
  })));
  if (route === "holidayschedule/notice") return { data: empty ? null : {
    Id: 1, Name: "Lễ Quốc khánh 2/9", StartDate: "2026-09-01T00:00:00", EndDate: "2026-09-02T00:00:00",
    Content: "Hoàn tất và bàn giao hồ sơ, công việc đang xử lý trước 17:00 ngày 31/08/2026.\nLịch trực: Phòng CSKH trực hotline 08:00 - 17:00 trong thời gian nghỉ.\nYêu cầu gửi trong thời gian nghỉ sẽ được xử lý từ ngày đi làm lại.",
    ContactName: "Người liên hệ mẫu", ContactPhone: "0900000000",
  } };
  if (route === "apartment") {
    const search = (query.get("search") ?? "").toLowerCase();
    return page(projects.filter((row) => row.Name.toLowerCase().includes(search) && (!query.get("ProjectStatus") || row.Status === Number(query.get("ProjectStatus")))));
  }
  if (/^apartment\/\d+$/.test(route)) return { data: projects[Number(route.split("/")[1]) - 1] };
  if (route === "news") {
    const selected = query.get("NewsTypeIds")?.split(",").filter(Boolean);
    return page(selected?.length ? news.filter((row) => selected.includes(String(row.NewsTypeId))) : news, 68);
  }
  if (route === "news/count") return { data: empty ? 0 : 68 };
  if (/^news\/\d+$/.test(route)) return { data: news.find((n) => n.Id === Number(route.split("/")[1])) ?? news[0] };
  if (route === "newstype") return list(newsTypes);
  if (route === "province") return list(provinces);
  if (route === "district") return list(districts.filter((d) => !query.has("ProvinceId") || d.ProvinceId === Number(query.get("ProvinceId"))));
  if (route === "ward") {
    const rows = query.get("IsNew") === "false" ? oldWards : wards;
    return list(rows.filter((w) => (!query.has("ProvinceId") || w.ProvinceId === Number(query.get("ProvinceId"))) && (!query.has("DistrictId") || w.DistrictId === Number(query.get("DistrictId")))));
  }
  if (/^ward\/\d+$/.test(route)) return { data: [...wards, ...oldWards].find(row => row.Id === Number(route.split("/")[1])) };
  if (route === "street") return list(streets.filter((s) => !query.has("WardId") || s.WardId === Number(query.get("WardId"))));
  if (/^street\/\d+$/.test(route)) return { data: streets.find(row => row.Id === Number(route.split("/")[1])) };
  if (route === "mergeward") return list(merges);
  if (route === "lookup/ward-agencies") return list(agencies);
  return null;
}
