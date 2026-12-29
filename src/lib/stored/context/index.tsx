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
import type { IUserAdminLookup, IUserAdminPublic } from "@/services/api/userAdmin/IUserAdmin";
import userAdminApi from "@/services/api/userAdmin/userAdminApi";
import utilsApi from "@/services/api/utilsApi";

type State = {
  branches: IBranchResponse[];
  managers: IUserAdminPublic[];
  provinces: IProvinceResponse[];
  districts: IDistrictResponse[];
  roles: IRoleResponse[];
  propType: IPropTypeResponse[];
  listUserAdmin: IUserAdminLookup[];
  managedUsers: IUserItem[];

  enumList: IEnumList;
  loading: boolean;
  collapsed: boolean;
  smallScreen: boolean;
  // Who the lookups were loaded for and when, so a reload in the same tab can reuse them.
  loadedFor?: string;
  loadedAt?: number;
  /** Chỉ người quản lý chức vụ mới đọc được danh sách chức vụ; người khác gọi sẽ bị API từ chối. */
  readRoles?: boolean;
};

type Action = {
  init: (opts?: { userId?: number | string; force?: boolean; readRoles?: boolean }) => Promise<void>;
  setCollapsed: (val: boolean) => void;
  setSmallScreen: (val: boolean) => void;
};

let initPromise: Promise<void> | undefined;
// Lookups load once per page load; retry a few times if the API was briefly down.
let initRetries = 0;
// shortcut: lookups are reused for 10 minutes per tab, so an edit made in another tab or by
// another user shows up after that; call init({ force: true }) after saving, or add server-side invalidation.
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

      init: ({ userId, force = false, readRoles = get().readRoles } = {}) => {
        if (initPromise) return initPromise;
        const state0 = get();
        const user = userId != null ? String(userId) : state0.loadedFor;
        if (
          !force &&
          user &&
          state0.loadedFor === user &&
          Date.now() - (state0.loadedAt ?? 0) < LOOKUP_TTL_MS &&
          (state0.loadedAt ?? 0) > Number(window.sessionStorage.getItem(LOOKUPS_STALE_KEY) ?? 0)
        ) {
          return Promise.resolve();
        }

        set(() => ({
          loading: true,
          readRoles,
        }));

        initPromise = (async () => {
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
            readRoles ? roleApi.get(opts) : undefined,
            provinceApi.get(opts),
            // District selectors filter by ProvinceId on the client. Fetch the complete
            // district catalog so older districts beyond the first global page remain searchable.
            districtApi.get({ ...opts, pageSize: 1000 }),
            propTypeApi.get(opts),
            lookupApi.getUserAdmin(),
            axiosClient.get<any, IApiResponse<IUserItem[]>>(meRoutes.managedUsers),
            utilsApi.enumList(),
          ]);

          // A failed request keeps the previous (session-cached) list instead of blanking it.
          const safeData = <T,>(result: PromiseSettledResult<T | undefined>, previous: any) =>
            result.status === "fulfilled" ? (result.value as any)?.data ?? previous : previous;
          const state = get();

          set(() => ({
            enumList: safeData(enumListResult, state.enumList),
            branches: safeData(branchResult, state.branches),
            managers: safeData(managerResult, state.managers),
            provinces: safeData(provinceResult, state.provinces),
            districts: safeData(districtResult, state.districts),
            roles: safeData(roleResult, state.roles),
            propType: safeData(propTypeResult, state.propType),
            listUserAdmin: safeData(userAdminResult, state.listUserAdmin),
            loading: false,
            managedUsers:
              managedUsersResult.status === "fulfilled"
                ? managedUsersResult.value?.data ?? state.managedUsers
                : state.managedUsers,
          }));

          const failed = [
            branchResult, managerResult, roleResult, provinceResult, districtResult,
            propTypeResult, userAdminResult, managedUsersResult, enumListResult,
          ].some((result) => result.status === "rejected");
          if (!failed) {
            initRetries = 0;
            set({ loadedFor: user, loadedAt: Date.now() });
          } else if (initRetries < 3) {
            initRetries += 1;
            window.setTimeout(() => void get().init({ userId: user, force: true }), 5000 * initRetries);
          }
        })().finally(() => {
          initPromise = undefined;
        });

        return initPromise;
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
