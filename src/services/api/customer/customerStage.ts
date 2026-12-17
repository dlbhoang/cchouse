// Values match ECustomerStage / ECustomerActivityType in the API.
export const CUSTOMER_STAGES = [
  { value: 0, label: "Mới", color: "default" },
  { value: 1, label: "Đã liên hệ", color: "blue" },
  { value: 2, label: "Đã xem nhà", color: "cyan" },
  { value: 3, label: "Đàm phán", color: "orange" },
  { value: 4, label: "Đã chốt", color: "green" },
  { value: 5, label: "Không thành", color: "red" },
];
export const STAGE_LOST = 5;

export const ACTIVITY_TYPES = [
  { value: 0, label: "Cuộc gọi" },
  { value: 1, label: "Nhắn tin" },
  { value: 2, label: "Gặp mặt" },
  { value: 3, label: "Xem nhà" },
  { value: 4, label: "Ghi chú" },
];
export const ACTIVITY_STAGE_CHANGE = 5;
export const ACTIVITY_MAX_LENGTH = 2000;
