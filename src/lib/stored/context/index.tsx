import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { IUserItem } from "@/components/features/user-admin/types/user-item";
import { meRoutes } from "@/constants/routes/me-routes";
import type { IApiResponse } from "@/lib/interfaces/base/IResponseBase";
import type { IEnumList } from "@/lib/interfaces/base/ISelectListBase";
import type {
  IDistrictResponse,
  IProvinceResponse,
} from "@/lib/interfaces/ConfigAddress/IConfigAddress";
import type { ISearchOptions } from "@/lib/interfaces/filter/ISearchOptions";
import type { IRoleResponse } from "@/lib/interfaces/IRole";
import type { IPropTypeResponse } from "@/lib/interfaces/Property/IPropType";
import { LOOKUPS_STALE_KEY, axiosClient } from "@/services/api/api_config";
import branchApi from "@/services/api/branch/branchApi";
import type { IBranchResponse } from "@/services/api/branch/IBranch";
import districtApi from "@/services/api/districtApi";
import lookupApi from "@/services/api/lookupApi";
import propTypeApi from "@/services/api/property/propTypeApi";
import provinceApi from "@/services/api/provinceApi";
import roleApi from "@/services/api/roleApi";
import type { IUserAdminPublic } from "@/services/api/userAdmin/IUserAdmin";
import userAdminApi from "@/services/api/userAdmin/userAdminApi";
import utilsApi from "@/services/api/utilsApi";

type State = {
  branches: IBranchResponse[];
  managers: IUserAdminPublic[];
  provinces: IProvinceResponse[];
  districts: IDistrictResponse[];
  roles: IRoleResponse[];
  propType: IPropTypeResponse[];
  listUserAdmin: IUserAdminPublic[];
  managedUsers: IUserItem[];

  enumList: IEnumList;
  loading: boolean;
  collapsed: boolean;
  smallScreen: boolean;
  // Who the lookups were loaded for and when, so a reload in the same tab can reuse them.
  loadedFor?: string;
  loadedAt?: number;
};

type Action = {
  init: (opts?: { userId?: number | string; force?: boolean }) => Promise<void>;
  setCollapsed: (val: boolean) => void;
  setSmallScreen: (val: boolean) => void;
};

// shortcut: lookups are reused for 10 minutes per tab, so an edit made in another tab or by
// another user shows up after that; add server-side invalidation if that is too slow.
export const LOOKUP_TTL_MS = 10 * 60 * 1000;

const opts: ISearchOptions = {
  pageIndex: 1,
  pageSize: 100,
};

export const useAdminContext = create(
  persist<State & Action>(
    (set, get) => ({
      loading: false,
      collapsed: false,
      smallScreen: false,
      enumList: {
        ApartmentUnitType: [],
        CustomerType: [],
        Direction: [],
        Equipments: [],
        Errors: [],
        Law: [],
        Literacy: [],
        Location: [],
        LocationFeature: [],
        MobileNetwork: [],
        PaymentMethod: [],
        Purpose: [],
        RequimentStatus: [],
        Root: [],
        Sex: [],
        StatusBase: [],
        NewsStatus: [],
        StatusUsage: [],
        Structures: [],
        SubAddresses: [],
        TransStatus: [],
        UsageLaw: [],
        UserStatus: [],
        Utilities: [],
        UserWebsiteStatus: [],
        UserWebsiteType: [],
      },
      managedUsers: [],

      branches: [],
      managers: [],
      provinces: [],
      districts: [],
      roles: [],
      propType: [],
      listUserAdmin: [],

      init: async ({ userId, force = false } = {}) => {
        const cached = get();
        const user = userId != null ? String(userId) : cached.loadedFor;
        if (
          !force &&
          user &&
          cached.loadedFor === user &&
          Date.now() - (cached.loadedAt ?? 0) < LOOKUP_TTL_MS &&
          (cached.loadedAt ?? 0) > Number(window.sessionStorage.getItem(LOOKUPS_STALE_KEY) ?? 0)
        ) {
          return;
        }

        set(() => ({
          loading: true,
        }));

        const [
          branchResult,
          managerResult,
          roleResult,
          provinceResult,
          districtResult,
          propTypeResult,
          userAdminResult,
          managedUsersResult,
          enumListResult,
        ] = await Promise.allSettled([
          branchApi.get(opts),
          userAdminApi.getUserAdminPublic(true),
          roleApi.get(opts),
          provinceApi.get(opts),
          // District selectors filter by ProvinceId on the client. Fetch the complete
          // district catalog so older districts beyond the first global page remain searchable.
          districtApi.get({ ...opts, pageSize: 1000 }),
          propTypeApi.get(opts),
          lookupApi.getUserAdmin(),
          axiosClient.get<any, IApiResponse<IUserItem[]>>(meRoutes.managedUsers),
          utilsApi.enumList(),
        ]);

        const safeData = <T,>(result: PromiseSettledResult<T | undefined>) =>
          result.status === "fulfilled" ? (result.value as any)?.data ?? [] : [];

        set(() => ({
          enumList:
            enumListResult.status === "fulfilled"
              ? enumListResult.value.data ?? {}
              : {
                  ApartmentUnitType: [],
                  CustomerType: [],
                  Direction: [],
                  Equipments: [],
                  Errors: [],
                  Law: [],
                  Literacy: [],
                  Location: [],
                  LocationFeature: [],
                  MobileNetwork: [],
                  PaymentMethod: [],
                  Purpose: [],
                  RequimentStatus: [],
                  Root: [],
                  Sex: [],
                  StatusBase: [],
                  NewsStatus: [],
                  StatusUsage: [],
                  Structures: [],
                  SubAddresses: [],
                  TransStatus: [],
                  UsageLaw: [],
                  UserStatus: [],
                  Utilities: [],
                  UserWebsiteStatus: [],
                  UserWebsiteType: [],
                },
          branches: safeData(branchResult),
          managers: safeData(managerResult),
          provinces: safeData(provinceResult),
          districts: safeData(districtResult),
          roles: safeData(roleResult),
          propType: safeData(propTypeResult),
          listUserAdmin: safeData(userAdminResult),
          loading: false,
          managedUsers:
            managedUsersResult.status === "fulfilled"
              ? managedUsersResult.value?.data ?? []
              : [],
        }));

        const results = [
          branchResult, managerResult, roleResult, provinceResult, districtResult,
          propTypeResult, userAdminResult, managedUsersResult, enumListResult,
        ];
        if (results.every((result) => result.status === "fulfilled")) {
          set({ loadedFor: user, loadedAt: Date.now() });
        }
      },

      setCollapsed(val) {
        set({ collapsed: val });
      },
      setSmallScreen(val) {
        set({ smallScreen: val });
      },
    }),
    {
      name: "context-storage",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
