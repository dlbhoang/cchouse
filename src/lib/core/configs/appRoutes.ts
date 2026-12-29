const admin = '/admin';
const website = '/website';

const DashboardRoutes = {
  dashboard: { url: `${admin}/dashboard/overview`, name: 'Thống kê tổng quan' },
  reportSpam: {
    url: `${admin}/dashboard/report-spam`,
    name: 'Báo xấu tin đăng',
  },
  consignment: {
    url: `${admin}/dashboard/consignment`,
    name: 'Ký gửi bất động sản',
  },
  planningRequest: {
    url: `${admin}/dashboard/planning-request`,
    name: 'Yêu cầu tra cứu quy hoạch',
  },
  report: { url: `${admin}/dashboard/report`, name: 'Báo cáo doanh thu' },
  userStatus: { url: '/user-status', name: 'Tình hình nhân sự' },
};

const ModeratedRoutes = {
  propTransfer: {
    url: `${admin}/prop-transfer`,
    name: 'Thay đổi người nhập BĐS',
  },
  verifyProperty: {
    url: `${admin}/verify-property`,
    name: 'Kiểm duyệt bất động sản',
  },
};

const WebstiteRoutes = {};

export const AppRoutes = {
  ...DashboardRoutes,
  ...WebstiteRoutes,
  ...ModeratedRoutes,
  home: { url: '/', name: 'Trang chủ' },
  login: { url: '/login', name: 'Đăng nhập' },
  onboarding: { url: '/onboarding', name: 'Hoàn thiện hồ sơ' },
  //
  userAdmin: { url: `${admin}/userAdmin`, name: 'Nhân sự' },
  employeeTasks: {
    url: `${admin}/employee-tasks`,
    name: 'Giao việc & KPI',
  },
  leaveRequest: {
    url: `${admin}/userAdmin/leave-request`,
    name: 'Đặt lịch nghỉ phép',
  },
  reminders: { url: `${admin}/reminders`, name: 'Ghi chú & Lịch nhắc' },
  internalChat: { url: `${admin}/internal-chat`, name: 'Chat nội bộ' },

  activity: { url: `${admin}/activity`, name: 'Lịch sử hoạt động' },
  employeeActivity: {
    url: `${admin}/employee-activity`,
    name: 'Nhật ký nhân viên',
  },
  customer: { url: `${admin}/customer`, name: 'Khách hàng' },
  userWebsite: {
    url: `${admin}/customer${website}`,
    name: 'Đăng ký thành viên',
  },

  sim: { url: `${admin}/sim`, name: 'Sim điện thoại' },

  // Property group
  property: { url: `${admin}/property`, name: 'Bất động sản' },
  propVerify: { url: `${admin}/property-verify`, name: 'Xác minh lại nguồn' },
  propTemp: {
    url: `${admin}/propTemp`,
    name: 'BĐS ngoài',
  },
  apartment: { url: `${admin}/apartment`, name: 'Danh sách dự án' },
  apartmentUnit: { url: `${admin}/apartment/unit`, name: 'Quản lý chung cư' },

  unitCompare: { url: `${admin}/apartment/unit/compare`, name: 'So sánh căn hộ' },
  propCompare: {
    url: `${admin}/property/propCompare`,
    name: 'So sánh bất động sản',
  },

  //
  map: { url: `${admin}/map`, name: 'Bản đồ' },

  //feed
  feed: { url: `${admin}/feed`, name: 'Nội bộ' },
  feedWebsite: { url: `${admin}/feed${website}`, name: 'Khách hàng' },
  feedPricing: {
    url: `${admin}/feed/pricing`,
    name: 'Biểu phí',
  },

  // config group
  config: { url: `${admin}/config`, name: 'Cài đặt chung' },
  sessions: {
    url: `${admin}/config/sessions`,
    name: 'Tài khoản đang đăng nhập',
  },
  branch: { url: `${admin}/config/branch`, name: 'Chi nhánh' },
  notifications: { url: `${admin}/config/notifications`, name: 'Thông báo' },
  holiday: { url: `${admin}/config/holiday`, name: 'Lịch nghỉ lễ' },
  document: { url: `${admin}/config/document`, name: 'Văn bản' },
  propType: { url: `${admin}/config/propType`, name: 'Loại bất động sản' },
  structure: { url: `${admin}/config/structure`, name: 'Kết cấu' },
  amenity: { url: `${admin}/config/amenity`, name: 'Tiện ích xung quanh' },
  imageReview: { url: `${admin}/config/image-review`, name: 'Duyệt ảnh tin' },
  package: { url: `${admin}/config/package`, name: 'Gói & đơn hàng' },

  news: { url: `${admin}/config/news`, name: 'Quản lý tin tức' },
  recruitment: { url: `${admin}/config/recruitment`, name: 'Tuyển dụng' },
  role: { url: `${admin}/config/role`, name: 'Chức vụ & Quyền' },
  department: { url: `${admin}/config/department`, name: 'Phòng ban' },
  address: { url: `${admin}/config/address`, name: 'Địa chỉ' },
  addressManager: {
    url: `${admin}/config/address-manager`,
    name: 'Quản lý địa chỉ',
  },
  areaManager: {
    url: `${admin}/config/area-manager`,
    name: 'Quản lý khu vực',
  },
  agencyManager: {
    url: `${admin}/config/agency-manager`,
    name: 'Quản lý cơ quan hành chính',
  },
  banner: { url: `${admin}/config/banner`, name: 'Cài đặt ảnh' },

  rule: { url: `${admin}/rule`, name: 'Thời gian làm việc' },
  trangPhuc: { url: `${admin}/trang-phuc`, name: 'Trang phục đi làm' },
  marketing: { url: `${admin}/marketing`, name: 'Marketing' },
  suDung: { url: `${admin}/su-dung`, name: 'Sử dụng phần mềm' },
  hoaHongBan: { url: `${admin}/hoa-hong-nha-ban`, name: 'Hoa hồng nhà bán' },
  hoaHongThue: { url: `${admin}/hoa-hong-nha-thue`, name: 'Hoa hồng nhà thuê' },
  hoiDapQuyDinh: { url: `${admin}/hoi-dap-quy-dinh`, name: 'Hỏi đáp quy định' },
  goiThuAi: { url: `${admin}/goi-thu-ai`, name: 'Gọi thử AI' },
};
