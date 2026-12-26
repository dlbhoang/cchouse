import type { AxiosRequestConfig } from "axios";
import useSWR, { preload } from "swr";
import type { ICountItem } from "@/lib/interfaces/base/ICountStatus";
import type {
  IListData,
  IMetaDto,
  ISingleData,
} from "@/lib/interfaces/base/IResponseBase";
import type {
  IPropAdminOpts,
  ISearchOptions,
} from "@/lib/interfaces/filter/ISearchOptions";
import type { IDuplicateAddress } from "@/lib/interfaces/Property/IDuplicateAddress";
import type { IPropAccess } from "@/services/property";
import type {
  IPropAdminMap,
  IPropCheckAddress,
  IPropQU,
  IPropRequest,
  IPropResponse,
} from "../../../lib/interfaces/Property/IProp";
import { axiosClient } from "../api_config";

const url = "Property";
type PropertyRequestConfig = AxiosRequestConfig & {
	suppressErrorNotification?: boolean;
};

const fetchPropertyList = async (
	[route, options]: readonly [string, IPropAdminOpts],
) =>
	axiosClient.get<any, IListData<IPropResponse>>(route, {
		params: { ...options, Status: options.Status?.toString() ?? 1 },
	});

const crud = {
	countOldProp(transType: number) {
		return axiosClient.get<any, IListData<IPropResponse>>(
			`${url}/CountOldProp/${transType}`,
		);
	},

	useGetCoordinates(params: IPropAdminOpts, enabled = true) {
		return useSWR(enabled ? [`${url}/GetCoordinates`, params] as const : null, async ([route, options]) => {
			return axiosClient.get<any, IListData<IPropAdminMap>>(route, {
				params: { ...options, Status: options.Status?.toString() ?? 1 },
				timeout: 30000,
				suppressErrorNotification: true,
			} as any);
		}, { shouldRetryOnError: false });
	},

	mutateKey: (key: unknown) =>
		Array.isArray(key) &&
			(key[0] === url || key[0] === `${url}/GetCoordinates` || key[0] === `${url}/MapResults`),
	useGet(params: IPropAdminOpts) {
		return useSWR([url, params] as const, fetchPropertyList);
	},
	preloadGet(params: IPropAdminOpts) {
		return preload([url, params] as const, fetchPropertyList);
	},
	useGetMapResults(params: IPropAdminOpts, enabled = true) {
		return useSWR(enabled ? [`${url}/MapResults`, params] as const : null, async ([, options]) => {
			return axiosClient.get<any, IListData<IPropResponse>>(url, {
				params: { ...options, Status: options.Status?.toString() ?? 1 },
				// This query includes permission filtering and a total count; allow
				// the API time to finish before surfacing a retry state.
				timeout: 30000,
				suppressErrorNotification: true,
			} as any);
		}, { shouldRetryOnError: false });
	},

	useGetMeta(query: string) {
		return useSWR(`${url}/Meta?${query}`, async (route) => {
			return axiosClient.get<any, ISingleData<IMetaDto>>(route);
		});
	},

	getById(id: number) {
		return axiosClient.get<any, ISingleData<IPropResponse>>(`${url}/${id}`);
	},
	get(params: IPropAdminOpts) {
		return axiosClient.get<any, IListData<IPropResponse>>(url, {
			params: { ...params, Status: params.Status?.toString() ?? 1 },
		});
	},
	add(data: IPropRequest, config?: PropertyRequestConfig) {
		return axiosClient.post<any, ISingleData<IPropResponse>>(url, data, config);
	},
	update(data: IPropRequest) {
		return axiosClient.put(`${url}/${data.Id}`, data);
	},
	delete(id: number) {
		return axiosClient.delete(`${url}/${id}`);
	},
};

const propertyApi = {
	...crud,

	getCustomerLogo() {
		return axiosClient.get<any, IListData<string>>(`${url}/CustomerLogo`);
	},

	togglePublic(id: number) {
		return axiosClient.put(`${url}/${id}/TogglePublic`);
	},
	countStatus(params?: IPropAdminOpts) {
		return axiosClient.get<any, IListData<ICountItem>>(`${url}/CountStatus`, {
			params,
		});
	},

	chooseAddress(id: number) {
		return axiosClient.put(`${url}/ChooseAddress/${id}`);
	},

	useGetDuplicateAddress(params: ISearchOptions) {
		return useSWR(`${url}/DuplicateAddress`, async (route) => {
			return axiosClient.get<any, IListData<IDuplicateAddress>>(route, {
				params,
			});
		});
	},

	checkAddress(params: IPropAdminOpts) {
		return axiosClient.get<
			any,
			ISingleData<{
				Duplicate: IPropCheckAddress[];
				OppositeTransType: IPropCheckAddress[];
			}>
		>(`${url}/CheckAddress`, { params });
	},

	quickUpdate(data: IPropQU) {
		return axiosClient.put(`${url}/${data.Id}/QuickUpdate`, data);
	},

	// changeOwner(data: { id: number; userAdminId: number | string }) {
	//   return axiosClient.put(`${url}/${data.id}/ChangeOwner/${data.userAdminId}`);
	// },
	// changeStatus(data: { id: number; status: number; note?: string }) {
	//   return axiosClient.put(`${url}/${data.id}/ChangeStatus`, data);
	// },
	// changeNote(data: { Id: number; Note: string }) {
	//   return axiosClient.put(`${url}/${data.Id}/ChangeNote`, data);
	// },

	// Số đầy đủ, backend ghi PhoneRevealLog; silent để không hiện toast "thành công".
	revealPhone(id: number) {
		return axiosClient.post<
			any,
			ISingleData<{ Phones: string[]; Used: number; Limit: number | null }>
		>(
			`${url}/${id}/reveal-phone`,
			undefined,
			{ silent: true },
		);
	},

	checkPropAccess(id: number) {
		return axiosClient.get<any, ISingleData<IPropAccess>>(
			`${url}/${id}/access-info`,
		);
	},
};
export default propertyApi;
