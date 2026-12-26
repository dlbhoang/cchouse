"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { RefreshCcw, Search } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { FormControl, FormField, FormItem } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DateRangeFilter } from "@/components/ui/form-field/date-range-filter";
import UserAdminCbxBField from "@/components/ui/form-field/user-admin-cbx";
import { Input } from "@/components/ui/input";
import StatusSelectField from "../common/status-select";
import { useAdminContext } from "@/lib/stored";
import { type ILeaveQuery, leaveQuerySchema } from "../types/leave-query";

type Props = { onSubmit: (values: ILeaveQuery) => void; opts: ILeaveQuery };

export default function FilterForm({ onSubmit, opts }: Props) {
  const roles = useAdminContext((state) => state.roles);
  const form = useForm<ILeaveQuery>({ resolver: zodResolver(leaveQuerySchema), values: opts });
  const reset = () => {
    const values = { pageIndex: 1, pageSize: 10 };
    form.reset(values);
    onSubmit(values);
  };

  return (
    <Form {...form}>
      <form className="leave-filter-fields" onSubmit={form.handleSubmit((values) => onSubmit({ ...values, pageIndex: 1 }))}>
        <div className="leave-floating-field leave-status-field"><span>Trạng thái <b>*</b></span><StatusSelectField name="Status" hiddenLabel placeholder="Chọn" className="w-full" contentClassName="leave-status-dropdown" /></div>
        <div className="leave-floating-field leave-role-field"><span>Chức vụ <b>*</b></span><FormField control={form.control} name="RoleId" render={({ field }) => <FormItem><Select value={field.value?.toString() ?? ""} onValueChange={(value) => field.onChange(Number(value))}><FormControl><SelectTrigger className="w-full"><SelectValue placeholder="Chọn" /></SelectTrigger></FormControl><SelectContent>{roles.map((role) => <SelectItem key={role.Id} value={role.Id.toString()}>{role.Name}</SelectItem>)}</SelectContent></Select></FormItem>} /></div>
        <div className="leave-floating-field leave-user-field"><span>Người tạo <b>*</b></span><UserAdminCbxBField name="UserRequestId" hiddenLabel placeholder="Chọn" className="w-full" /></div>
        <div className="leave-floating-field leave-date-field"><span>Thời gian <b>*</b></span><DateRangeFilter name="dateRange" fromDateName="fromDate" toDateName="toDate" compact placeholder={["Từ ngày", "Đến ngày"]} /></div>
        <FormField control={form.control} name="search" render={({ field }) => <FormItem className="leave-search-container"><FormControl><Input className="leave-search-field" placeholder="Tìm mã đơn nghỉ phép" value={field.value ?? ""} onChange={field.onChange} /></FormControl></FormItem>} />
        <Button className="leave-search-button" type="submit"><Search size={16} />Tìm kiếm</Button>
        <Button className="leave-reset-button" type="button" variant="outline" aria-label="Đặt lại bộ lọc" onClick={reset}><RefreshCcw size={17} /></Button>
      </form>
    </Form>
  );
}
