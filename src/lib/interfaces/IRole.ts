export interface IRoleRequest {
  Id?: number;
  Code?: string;
  Name: string;
  DepartmentId?: number;
  DepartmentName?: string | null;
  Description?: string | null;
  IsActive?: boolean;
  UsesGranularPermissions?: boolean;
  Permission?: number;
  PermissionKeys?: string[];
  Color?: string;
}

export interface IRoleResponse extends IRoleRequest {
  Id: number;
  Code: string;
  Name: string;
  Permission: number;
  NumberOfUsers: number;
  CreatedBy: string;
  CreatedDate: string;
  UpdatedDate: string | null;
  IsActive: boolean;
  UsesGranularPermissions: boolean;
  PermissionKeys: string[];
}

export interface IRolePermissionDefinition {
  Key: string;
  ModuleValue: number;
  ModuleName: string;
  ResourceKey: string;
  ResourceName: string;
  ActionKey: string;
  ActionName: string;
}

export interface ISysPermission {
  Value: number;
  AllowDeleteKey: number | null;
  Name: string;
  Describe: string;
}
