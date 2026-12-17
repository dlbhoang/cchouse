import useSWR from "swr";
import type { ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "./api_config";

const url = "EmployeeTask";

export enum EmployeeTaskStatus {
  Assigned = 0,
  InProgress = 1,
  Completed = 2,
}

export enum EmployeeTaskType {
  General = 0,
  PropertyEntry = 1,
  PropertyInspection = 2,
}

export interface IEmployeeTaskWorkLog {
  Id: number;
  WorkDate: string;
  Minutes: number;
  Description: string;
}

export interface IEmployeeTask {
  Id: number;
  Title: string;
  Description: string;
  TaskType: EmployeeTaskType;
  PropertyId?: number | null;
  PropertyResult?: string | null;
  AssigneeId: number;
  AssigneeName: string;
  AssignedById: number;
  AssignedByName: string;
  DueDate: string;
  Status: EmployeeTaskStatus;
  CompletedAt?: string | null;
  CompletionNote?: string | null;
  TotalMinutes: number;
  WorkLogs: IEmployeeTaskWorkLog[];
}

export interface IEmployeeTaskKpi {
  EmployeeId: number;
  EmployeeName: string;
  AssignedCount: number;
  CompletedCount: number;
  TotalMinutes: number;
  ReportSubmitted: boolean;
  ReportContent?: string | null;
  ReportAttachmentUrl?: string | null;
}

export interface IEmployeeWeeklyReport {
  WeekStartDate: string;
  Content: string;
  AttachmentUrl?: string | null;
  SubmittedAt: string;
}

export interface IEmployeeTaskBoard {
  WeekStartDate: string;
  CanManage: boolean;
  WeeklyReportRequired: boolean;
  MyReport?: IEmployeeWeeklyReport | null;
  Tasks: IEmployeeTask[];
  Employees: { Id: number; Name: string }[];
  Kpis: IEmployeeTaskKpi[];
}

export interface IEmployeeTaskCreateRequest {
  Title: string;
  Description: string;
  TaskType: EmployeeTaskType;
  PropertyId?: number;
  AssigneeId: number;
  DueDate: string;
}

export interface IEmployeeTaskWorkLogRequest {
  WorkDate: string;
  Minutes: number;
  Description: string;
}

const employeeTaskApi = {
  mutateKey: url,
  useGetBoard(weekStartDate: string) {
    return useSWR(`${url}?weekStartDate=${weekStartDate}`, (route) =>
      axiosClient.get<any, ISingleData<IEmployeeTaskBoard>>(route)
    );
  },
  createTask(data: IEmployeeTaskCreateRequest) {
    return axiosClient.post(`${url}/tasks`, data);
  },
  addWorkLog(taskId: number, data: IEmployeeTaskWorkLogRequest) {
    return axiosClient.post(`${url}/tasks/${taskId}/work-logs`, data);
  },
  linkProperty(taskId: number, propertyId: number) {
    return axiosClient.put(`${url}/tasks/${taskId}/property`, { PropertyId: propertyId });
  },
  completeTask(taskId: number, propertyResult?: string) {
    return axiosClient.post(`${url}/tasks/${taskId}/complete`, { PropertyResult: propertyResult });
  },
  setWeeklyReportRequirement(weekStartDate: string, isRequired: boolean) {
    return axiosClient.put(`${url}/reports/requirement`, {
      WeekStartDate: weekStartDate,
      IsRequired: isRequired,
    });
  },
  submitWeeklyReport(
    weekStartDate: string,
    content: string,
    attachmentUrl?: string
  ) {
    return axiosClient.post(`${url}/reports`, {
      WeekStartDate: weekStartDate,
      Content: content,
      AttachmentUrl: attachmentUrl,
    });
  },
};

export default employeeTaskApi;
