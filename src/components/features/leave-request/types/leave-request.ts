import dayjs from 'dayjs';
import * as z from 'zod';

export const LeaveRequestSchema = z
  .object({
    Id: z.union([z.number(), z.null()]).optional(),
    StartDate: z.coerce.date<Date>({
      message: 'Vui lòng chọn ngày bắt đầu',
    }),
    EndDate: z.coerce.date<Date>({
      message: 'Vui lòng chọn ngày kết thúc',
    }),
    RequestNotes: z
      .string()
      .min(10, { message: 'Lý do không được để trống, tối thiểu 10 ký tự' })
      .max(300, { message: 'Lý do không được vượt quá 300 ký tự' }),
    Type: z.union([z.number(), z.null()]).optional(),
  })
  .refine((data) => data.EndDate >= data.StartDate, {
    message: 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu',
    path: ['EndDate'],
  });

export type ILeaveRequest = z.infer<typeof LeaveRequestSchema>;

/** Gửi ngày không kèm giờ: Date tự đổi sang UTC nên 0h giờ Việt Nam thành hôm trước. */
export const toLeavePayload = (data: ILeaveRequest) => ({
  ...data,
  StartDate: dayjs(data.StartDate).format('YYYY-MM-DD'),
  EndDate: dayjs(data.EndDate).format('YYYY-MM-DD'),
});
