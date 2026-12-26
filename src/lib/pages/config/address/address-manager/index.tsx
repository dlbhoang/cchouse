"use client";

import { CircleX, Plus, Search, SquarePen, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import useSWR, { useSWRConfig } from "swr";

import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import AddressModal from "./address-modal";
import StreetProposalQueue from "./street-proposal-queue";
import { cn } from "@/lib/utils";
import { useAdminContext } from "@/lib/stored";
import streetApi from "@/services/api/streetApi";
import wardApi from "@/services/api/wardApi";
import provinceApi from "@/services/api/provinceApi";
import districtApi from "@/services/api/districtApi";
import mergeWardApi from "@/services/api/mergeWardApi";
import {
  getLegacyProvinceCode,
  getLegacyProvinceDisplayName,
  legacyProvinceNamesByCode,
} from "./legacyProvinceNames";

type AddressMode = "new" | "old";

type Item = {
  kind: "province" | "district" | "ward" | "street";
  id: number;
  name: string;
  shortName?: string;
  sub?: string;
  keywords: string;
  active: boolean;
  oldDistrictId?: number;
  districtId?: number;
  oldWardId?: number;
  newWardId?: number;
  wardId?: number;
  count?: number;
  managed?: boolean;
};

const PAGE_ALL = { pageIndex: 1, pageSize: 10000 };
const figmaProvinceShortNames: Record<string, string> = {
  "hồ chí minh": "TP. HCM",
  "hà nội": "HN",
  "đà nẵng": "ĐN",
  "đồng nai": "ĐNA",
  "khánh hòa": "KH",
  "cần thơ": "CT",
  "lâm đồng": "LĐ",
  "huế": "HUẾ",
};
const provinceShortNamesByRefKey: Record<string, string> = {
  "01": "HNI",
  "04": "CBG",
  "08": "TGQ",
  "11": "DBN",
  "12": "LCU",
  "14": "SLA",
  "15": "LCI",
  "19": "TNN",
  "20": "LSN",
  "22": "QNH",
  "24": "BNH",
  "25": "PTO",
  "31": "HPG",
  "33": "HYN",
  "37": "NBH",
  "38": "THA",
  "40": "NAN",
  "42": "HTH",
  "44": "QTI",
  "46": "TTH",
  "48": "DNG",
  "51": "QNI",
  "52": "GLI",
  "56": "KHA",
  "66": "DLK",
  "68": "LDG",
  "75": "DNI",
  "79": "HCM",
  "80": "TNH",
  "82": "DTP",
  "86": "VLG",
  "91": "AGG",
  "92": "CTO",
  "96": "CMU",
};

// Backend chưa trả field Status trong IConfigAddress: thiếu = "Hoạt động".
const isActive = (x: object) => {
  const status = (x as { Status?: unknown }).Status;
  return status === undefined || status === null || status === 1 || status === "Active";
};

const norm = (s: string) => s.toLocaleLowerCase("vi");
const normalizeAddressSearch = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("vi")
    .replace(/đ/g, "d")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");

function RowName({ name }: { name: string }) {
  // "Hai Bà Trưng (đoạn từ ...)" → phần trong ngoặc in nghiêng, như Figma.
  const i = name.indexOf(" (");
  if (i === -1 || /^\(\d+\)$/.test(name.slice(i + 1).trim())) return <>{name}</>;
  return (
    <>
      {name.slice(0, i + 1)}
      <span className="font-normal italic">{name.slice(i + 1)}</span>
    </>
  );
}

function Column({
  title,
  items,
  selectedId,
  onSelect,
  loading,
  onAdd,
  onEdit,
  onDelete,
  emptyMessage,
  searchValue,
  onSearch,
}: {
  title: string;
  items: Item[];
  selectedId?: number;
  onSelect?: (id: number) => void;
  loading?: boolean;
  onAdd?: () => void;
  onEdit?: (item: Item) => void;
  onDelete?: (item: Item) => void;
  emptyMessage?: string;
  searchValue?: string;
  onSearch?: (value: string) => void;
}) {
  return (
    <div className="flex h-full min-w-px flex-1 flex-col overflow-hidden rounded-xl border border-[#f5f5f5] bg-white">
      <div className="address-manager-column-header flex shrink-0 items-center gap-3 px-4 py-3">
        <div className="flex min-w-px flex-1 items-center gap-2.5">
          <p className="whitespace-nowrap text-sm font-bold leading-5 text-[#0a0a0a]">{title}</p>
          <span className="flex size-7 items-center justify-center rounded-full bg-[#0688f0] text-xs font-semibold leading-4 text-white">
            {items.length}
          </span>
        </div>
        <button
          type="button"
          aria-label={`Thêm mới ${title}`}
          onClick={onAdd}
          className="flex size-5 items-center justify-center text-[#0a0a0a]"
        >
          <Plus size={18} />
        </button>
      </div>
      {onSearch && (
        <div className="shrink-0 border-b border-[#f5f5f5] p-2">
          <Input
            value={searchValue ?? ""}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Tìm kiếm"
            aria-label={`Tìm kiếm ${title}`}
            className="h-10 rounded-[10px] border-[#e5e5e5] bg-white px-3 text-sm placeholder:text-[#737373] focus:border-[#0688f0] focus:ring-2 focus:ring-[#0688f0]/20"
          />
        </div>
      )}
      <div className="scrollbar-thin scrollbar-thumb-neutral-300 scrollbar-track-transparent overscroll-contain flex min-h-0 flex-1 flex-col overflow-y-auto hover:scrollbar-thumb-neutral-400">
        {loading && <p className="p-3 text-xs text-[#737373]">Đang tải...</p>}
        {!loading && items.length === 0 && (
          <div className="flex min-h-40 flex-1 flex-col items-center justify-center gap-2 text-center text-[#737373]">
            <span className="flex size-10 items-center justify-center rounded-full bg-[#e8f3ff] text-[#0688f0]">
              <CircleX size={18} />
            </span>
            <span className="text-xs">{emptyMessage ?? "Chưa có thông tin hiển thị"}</span>
          </div>
        )}
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "address-manager-row group flex shrink-0 items-center shadow-[inset_0_-1px_0_#f5f5f5] border-l-2 border-l-transparent px-4 text-left",
              item.id === selectedId ? "border-l-transparent bg-[#eff6ff]" : "bg-white hover:bg-[#fafafa]",
              !onSelect && "cursor-default"
            )}
          >
            <button
              type="button"
              onClick={() => onSelect?.(item.id)}
              aria-pressed={onSelect ? item.id === selectedId : undefined}
              className="flex min-w-0 flex-1 flex-col gap-1 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0688f0]"
            >
              <div className="flex w-full min-w-0 items-center gap-1.5">
                <p title={item.name} className="address-manager-row-name min-w-0 truncate font-semibold text-[#0a0a0a]">
                  <RowName name={item.name} />
                  {item.count !== undefined && <span className="ml-1 font-medium text-[#525252]">({item.count})</span>}
                </p>
              </div>
              <div className="address-manager-row-detail flex w-full min-w-0 items-center gap-2">
                {item.sub && (
                  <span title={item.sub} className="line-clamp-2 min-w-0 whitespace-normal text-[#0a0a0a]">{item.sub}</span>
                )}
                <span
                  className={cn("size-1.5 shrink-0 rounded-full", item.active ? "bg-[#22c55e]" : "bg-[#a3a3a3]")}
                  role="img"
                  aria-label={item.active ? "Hoạt động" : "Ngừng hoạt động"}
                />
              </div>
            </button>
            {(onEdit || onDelete) && item.managed !== false && (
              <div className="address-manager-row-actions flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                {onEdit && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button type="button" aria-label={`Chỉnh sửa ${item.name}`} onClick={() => onEdit(item)} className="rounded p-1 text-[#525252] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0688f0]/40">
                        <SquarePen size={20} aria-hidden="true" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top">Chỉnh sửa</TooltipContent>
                  </Tooltip>
                )}
                {onDelete && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button type="button" aria-label={`Xóa ${item.name}`} onClick={() => onDelete(item)} className="rounded p-1 text-[#dc3e42] hover:bg-[#fff1f0] hover:text-[#b42318] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dc3e42]/30">
                        <Trash2 size={20} aria-hidden="true" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top">Xóa</TooltipContent>
                  </Tooltip>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AddressManagerPage() {
  const { provinces, districts, init } = useAdminContext();
  const [mode, setMode] = useState<AddressMode>("new");
  const [query, setQuery] = useState("");
  const [searchSuggestionsOpen, setSearchSuggestionsOpen] = useState(false);
  const [provinceQuery, setProvinceQuery] = useState("");
  const [districtQuery, setDistrictQuery] = useState("");
  const [wardQuery, setWardQuery] = useState("");
  const [streetQuery, setStreetQuery] = useState("");
  const [provinceId, setProvinceId] = useState<number>();
  const [oldProvinceCode, setOldProvinceCode] = useState<string>();
  const [districtId, setDistrictId] = useState<number>();
  const [wardId, setWardId] = useState<number>();
  const [pendingSearchWardId, setPendingSearchWardId] = useState<number>();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Item>();
  const [deleteTarget, setDeleteTarget] = useState<Item>();
  const [confirmTarget, setConfirmTarget] = useState<Item>();
  const [createKind, setCreateKind] = useState<"province" | "district" | "ward" | "street">("ward");
  const { mutate } = useSWRConfig();
  const addNew = (kind: "province" | "district" | "ward" | "street" = mode === "new" ? "ward" : "district") => {
    setEditTarget(undefined);
    setCreateKind(kind);
    setModalOpen(true);
  };

  const deleteItem = async (item: Item) => {
    try {
      if (item.kind === "province") await provinceApi.delete(item.id);
      else if (item.kind === "district") await districtApi.delete(item.id);
      else if (item.kind === "ward") await wardApi.delete(item.id);
      else await streetApi.delete(item.id);
      setDeleteTarget(undefined);
      const kindLabel = { province: "tỉnh/thành", district: "quận/huyện", ward: "phường/xã", street: "đường" }[item.kind];
      toast(`Xoá ${kindLabel} ${item.name} thành công!`, { position: "top-right" });
      void init({ force: true });
      void mutate((key) => Array.isArray(key) && String(key[0]).startsWith("addr-"));
    } catch (error) {
      // 400 = referenced elsewhere; other failures already show the server message.
      if ((error as { status?: number })?.status === 400) setDeleteTarget(item);
    }
  };

  useEffect(() => {
    if (!provinceId && provinces.length) {
      const hcmProvince = provinces.find((province) =>
        norm(province.Name).includes("hồ chí minh")
      );
      setProvinceId((hcmProvince ?? provinces[0]).Id);
    }
  }, [provinces, provinceId]);

  const oldDistricts = useSWR(
    mode === "old" && provinceId ? ["addr-district-old", provinceId] : null,
    () => districtApi.get({ ...PAGE_ALL, ProvinceId: provinceId })
  );
  const oldProvinceDistrictRows = useMemo(
    () => (oldDistricts.data?.data ?? []).filter(
      (district) => getLegacyProvinceCode(district.RefKey) === oldProvinceCode
    ),
    [oldDistricts.data, oldProvinceCode]
  );
  const defaultLegacyProvinceCode = (currentProvinceId?: number) => {
    const availableCodes = [...new Set(
      districts
        .filter((district) => district.ProvinceId === currentProvinceId)
        .map((district) => getLegacyProvinceCode(district.RefKey))
        .filter((code): code is string => Boolean(code))
    )].sort((a, b) => Number(a) - Number(b));
    const currentRefKey = provinces.find((province) => province.Id === currentProvinceId)?.RefKey;
    return currentRefKey && availableCodes.includes(currentRefKey)
      ? currentRefKey
      : availableCodes[0] ?? Object.keys(legacyProvinceNamesByCode)[0];
  };
  const mergeWards = useSWR("addr-merge-wards", () => mergeWardApi.get());
  const searchableWards = useSWR("addr-search-wards", () =>
    wardApi.get({ ...PAGE_ALL, IsNew: true }),
  );
  // ~10.000 đường (3–4 giây) chỉ dùng cho gợi ý tìm kiếm: tải khi bắt đầu gõ, không tải lúc mở trang.
  const searchableStreets = useSWR(
    query.trim() ? "addr-search-streets" : null,
    () => streetApi.get({ ...PAGE_ALL, IsNew: true }),
    { revalidateIfStale: false, revalidateOnFocus: false },
  );
  // The all-streets list above stops at 10,000 rows, so the typed text also goes to the server.
  const [searchTerm, setSearchTerm] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSearchTerm(query.split(",")[0].trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);
  const foundStreets = useSWR(
    searchTerm.length >= 2 ? ["addr-search-street-term", searchTerm] : null,
    () => streetApi.get({ ...PAGE_ALL, IsNew: true, search: searchTerm }),
    { keepPreviousData: true },
  );
  const streetSearchRows = [
    ...new Map(
      [...(searchableStreets.data?.data ?? []), ...(foundStreets.data?.data ?? [])]
        .map((street) => [street.Id, street]),
    ).values(),
  ];
  const provinceDistricts = useMemo(
    () => mode === "old"
      ? oldProvinceDistrictRows
      : districts.filter((d) => d.ProvinceId === provinceId),
    [districts, mode, oldProvinceDistrictRows, provinceId]
  );

  useEffect(() => {
    const defaultDistrict =
      provinceDistricts.find((district) => norm(district.Name) === "quận 1") ??
      provinceDistricts[0];
    setDistrictId(defaultDistrict?.Id);
    if (mode === "old") setWardId(undefined);
  }, [provinceDistricts, mode]);

  // Địa chỉ mới: Phường/Xã + Đường đều theo ProvinceId (IsNew).
  const newWards = useSWR(
    mode === "new" && provinceId ? ["addr-ward-new", provinceId] : null,
    () => wardApi.get({ ...PAGE_ALL, IsNew: true, ProvinceId: provinceId })
  );
  const newStreets = useSWR(
    mode === "new" && provinceId && wardId
      ? ["addr-street-new", provinceId, wardId]
      : null,
    () => streetApi.get({ ...PAGE_ALL, WardId: wardId, IsNew: true })
  );
  // Địa chỉ cũ: quận/huyện (cũ) → phường/xã (cũ) → các đường gắn trực tiếp với phường/xã cũ.
  const oldWards = useSWR(
    mode === "old" && districtId ? ["addr-ward-old", districtId] : null,
    () => wardApi.get({ ...PAGE_ALL, DistrictId: districtId, IsNew: false })
  );
  const selectedOldWard = oldWards.data?.data?.find((ward) => ward.Id === wardId);
  const defaultOldWard = oldWards.data?.data?.find(
    (ward) => norm(ward.Name) === "phường bến nghé"
  ) ?? oldWards.data?.data?.[0];
  const effectiveWardId = mode === "old"
    ? wardId ?? defaultOldWard?.Id
    : wardId;
  const oldWardMerge = (mergeWards.data?.data ?? []).find(
    (merge) => merge.OldWardId === (selectedOldWard?.Id ?? effectiveWardId)
  );
  const oldMappedStreets = useSWR(
    mode === "old" && effectiveWardId
      ? ["addr-street-old-mapped", effectiveWardId]
      : null,
    () => streetApi.get({ ...PAGE_ALL, OldWardId: effectiveWardId })
  );

  const q = normalizeAddressSearch(query);
  const keep = (i: Item) => {
    if (!q || normalizeAddressSearch(i.keywords).includes(q)) return true;
    if (mode === "old") return false;
    if (mode !== "new") return false;
    if (i.kind === "province") return matchedSearchProvinceIds.has(i.id);
    if (i.kind === "ward") return matchedSearchWardIds.has(i.id);
    return false;
  };
  const matchesColumnQuery = (item: Item, value: string) =>
    !value.trim() || normalizeAddressSearch(item.keywords).includes(normalizeAddressSearch(value));
  const isHcmSelected = norm(
    provinces.find((province) => province.Id === provinceId)?.Name ?? ""
  ).includes("hồ chí minh");

  const provinceOrder = ["hồ chí minh", "hà nội", "đà nẵng", "đồng nai", "khánh hòa", "cần thơ", "lâm đồng", "huế"];
  const provinceRank = new Map(provinceOrder.map((name, index) => [name, index]));
  const provinceItems: Item[] = [...provinces]
    .sort((a, b) => {
      const aRank = provinceRank.get(norm(a.Name.replace(/^(tỉnh|thành phố)\s+/i, ""))) ?? Number.MAX_SAFE_INTEGER;
      const bRank = provinceRank.get(norm(b.Name.replace(/^(tỉnh|thành phố)\s+/i, ""))) ?? Number.MAX_SAFE_INTEGER;
      return aRank - bRank ||
        a.Name.localeCompare(b.Name, "vi");
    })
    .map((p) => {
      const type = p.Type?.trim() ?? "";
      const provinceName = p.Name.trim();
      const hasTypePrefix = /^(tỉnh|thành phố)\s/i.test(provinceName);
      const fullName = hasTypePrefix
        ? provinceName
        : type && !norm(provinceName).startsWith(norm(type))
          ? `${type} ${provinceName}`
          : provinceName;
      const shortNameKey = norm(provinceName).replace(/^(tỉnh|thành phố)\s+/, "");
      const shortName = p.ShortName?.trim();
      const displayShortName = shortName && norm(shortName).replace(/^(tỉnh|thành phố)\s+/, "") !== shortNameKey
        ? shortName
        : figmaProvinceShortNames[shortNameKey] ?? provinceShortNamesByRefKey[p.RefKey];
      return {
        kind: "province" as const,
        id: p.Id,
        name: fullName,
        count: searchableWards.data
          ? searchableWards.data.data.filter((ward) => ward.ProvinceId === p.Id).length
          : undefined,
        sub: displayShortName
          ? `(${displayShortName})`
          : undefined,
        keywords: `${fullName} ${p.Name} ${shortName ?? ""} ${p.RefKey ?? ""} ${p.Slug ?? ""}`,
        active: isActive(p),
      };
    });
  const oldProvinceDistrictCounts = new Map<string, number>();
  for (const district of districts) {
    const code = getLegacyProvinceCode(district.RefKey);
    if (code) oldProvinceDistrictCounts.set(code, (oldProvinceDistrictCounts.get(code) ?? 0) + 1);
  }
  const oldProvinceItems: Item[] = Object.entries(legacyProvinceNamesByCode)
    .map(([code, name]) => {
      const count = oldProvinceDistrictCounts.get(code) ?? 0;
      const displayName = getLegacyProvinceDisplayName(code);
      return {
        kind: "province" as const,
        id: -Number(code),
        name: displayName,
        count,
        sub: "(trước sáp nhập)",
        keywords: `${displayName} ${name} ${code} cũ`,
        active: count > 0,
        managed: false,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const selectedOldProvinceItem = oldProvinceItems.find(
    (item) => item.id === -Number(oldProvinceCode)
  );
  const selectedCurrentProvinceName = provinceItems.find(
    (item) => item.id === provinceId
  )?.name;
  const modalProvinceOptions = mode === "old" && oldProvinceCode && provinceId
    ? [{
        id: provinceId,
        name: `${selectedOldProvinceItem?.name ?? getLegacyProvinceDisplayName(oldProvinceCode)} (cũ) — thuộc ${selectedCurrentProvinceName ?? "tỉnh/thành hiện hành"}`,
      }]
    : provinceItems.map((province) => ({ id: province.id, name: province.name }));

  // "Trước sáp nhập" rows say which current unit each old one now belongs to.
  const currentWardSub = (newWardId?: number | null, oldWardId?: number | null) => {
    const id = newWardId ?? mergeWards.data?.data?.find((merge) => merge.OldWardId === oldWardId)?.NewWardId;
    const name = searchableWards.data?.data?.find((ward) => ward.Id === id)?.Name;
    return name ? `(${name} mới)` : undefined;
  };
  const wardItems = (rows: typeof newWards.data, withDistrict: boolean): Item[] =>
    (rows?.data ?? []).map((w) => ({
      kind: "ward",
      id: w.Id,
      name: w.Name,
      oldDistrictId: w.DistrictId,
      newWardId: mergeWards.data?.data?.find((merge) => merge.OldWardId === w.Id)?.NewWardId,
      sub: withDistrict ? (w.DistrictName ? `(${w.DistrictName} cũ)` : undefined) : currentWardSub(undefined, w.Id),
      keywords: `${w.Name} ${w.RefKey ?? ""} ${w.Slug ?? ""} ${w.DistrictName ?? ""}`,
      active: isActive(w),
    }));

  const newWardRows = (newWards.data?.data ?? []).filter((ward) =>
    ward.ProvinceId === provinceId
  );
  const oldDistrictsByNewWard = useMemo(() => {
    const namesByWard = new Map<number, Set<string>>();
    for (const merge of mergeWards.data?.data ?? []) {
      const names = namesByWard.get(merge.NewWardId) ?? new Set<string>();
      names.add(merge.OldDistrictName);
      namesByWard.set(merge.NewWardId, names);
    }
    return new Map(
      [...namesByWard].map(([id, names]) => [id, [...names].join(", ")])
    );
  }, [mergeWards.data]);
  const oldDistrictOrderByNewWard = useMemo(() => {
    const orderByWard = new Map<number, number>();
    for (const merge of mergeWards.data?.data ?? []) {
      orderByWard.set(
        merge.NewWardId,
        Math.min(orderByWard.get(merge.NewWardId) ?? Number.MAX_SAFE_INTEGER, merge.OldDistrictId)
      );
    }
    return orderByWard;
  }, [mergeWards.data]);
  const oldWardById = useMemo(
    () => new Map((mergeWards.data?.data ?? []).map((merge) => [merge.OldWardId, merge])),
    [mergeWards.data]
  );
  const figmaWardOrder = [
    "phường sài gòn",
    "phường cầu ông lãnh",
    "phường bàn cờ",
    "phường bình tây",
    "phường vườn lài",
    "phường hạnh thông",
    "phường tân sơn hòa",
  ];
  const figmaWardRank = new Map(figmaWardOrder.map((name, index) => [name, index]));
  const newWardItems: Item[] = newWardRows.map((ward) => ({
    kind: "ward" as const,
    id: ward.Id,
    name: ward.Name,
    // Only the selected ward: the all-streets lookup stops at 10,000 rows, so other counts would be wrong.
    count: ward.Id === wardId && newStreets.data
      ? newStreets.data.data.length
      : undefined,
    oldDistrictId: ward.DistrictId,
    sub: (() => {
      const district = districts.find((item) => item.Id === ward.DistrictId);
      const isArchiveParent = district?.RefKey?.startsWith("DVHC2025-") ||
        ward.DistrictName?.startsWith("Đơn vị cấp xã 2025");
      const districtName = oldDistrictsByNewWard.get(ward.Id) ??
        (isArchiveParent ? undefined : district?.Name ?? ward.DistrictName);
      return districtName ? `(${districtName} cũ)` : undefined;
    })(),
    keywords: `${ward.Name} ${ward.RefKey ?? ""} ${ward.Slug ?? ""}`,
    active: isActive(ward),
  })).sort((a, b) => {
    const aPreferred = isHcmSelected && norm(a.name.replace(/\s+\(\d+\)$/, "")) === "phường sài gòn";
    const bPreferred = isHcmSelected && norm(b.name.replace(/\s+\(\d+\)$/, "")) === "phường sài gòn";
    if (aPreferred !== bPreferred) return aPreferred ? -1 : 1;
    const aName = norm(a.name.replace(/\s+\(\d+\)$/, ""));
    const bName = norm(b.name.replace(/\s+\(\d+\)$/, ""));
    const aFigmaRank = figmaWardRank.get(aName) ?? Number.MAX_SAFE_INTEGER;
    const bFigmaRank = figmaWardRank.get(bName) ?? Number.MAX_SAFE_INTEGER;
    return aFigmaRank - bFigmaRank ||
      (oldDistrictOrderByNewWard.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
      (oldDistrictOrderByNewWard.get(b.id) ?? Number.MAX_SAFE_INTEGER) ||
      a.name.localeCompare(b.name, "vi");
  });

  useEffect(() => {
    if (
      mode === "new" &&
      !newWardItems.some((item) => item.id === wardId)
    ) {
      if (pendingSearchWardId !== undefined) {
        if (newWardItems.some((item) => item.id === pendingSearchWardId)) {
          setWardId(pendingSearchWardId);
          setPendingSearchWardId(undefined);
        }
        return;
      }
      const preferredWard = isHcmSelected
        ? newWardItems.find((item) => norm(item.name) === "phường sài gòn")
        : undefined;
      setWardId((preferredWard ?? newWardItems[0])?.id);
    }
  }, [mode, provinceId, newWardItems, isHcmSelected, wardId, pendingSearchWardId]);

  const figmaStreetOrder = [
    "lê duẩn",
    "đồng khởi",
    "nguyễn huệ",
    "nam kỳ khởi nghĩa",
    "hai bà trưng",
    "mạc đĩnh chi",
    "pasteur",
    "võ văn kiệt",
  ];
  const figmaStreetRank = new Map(figmaStreetOrder.map((name, index) => [name, index]));
  const streetItems: Item[] = (newStreets.data?.data ?? [])
    .filter((street) => street.WardId === wardId)
    .map((s) => ({
      kind: "street" as const,
      id: s.Id,
      name: s.Name.replace(/^đường\s+/i, ""),
      shortName: s.ShortName,
      wardId: s.WardId ?? undefined,
      districtId: s.DistrictId,
      oldWardId: s.OldWardId ?? undefined,
      sub: s.OldWardId && oldWardById.has(s.OldWardId)
        ? `(${oldWardById.get(s.OldWardId)?.OldWardName} cũ)`
        : undefined,
      keywords: `${s.Name} ${s.RefKey ?? ""} ${s.Slug ?? ""}`,
      active: isActive(s),
    })).sort((a, b) => {
      const aName = norm(a.name.replace(/^đường\s+/i, ""));
      const bName = norm(b.name.replace(/^đường\s+/i, ""));
      const aRank = figmaStreetRank.get(aName) ?? Number.MAX_SAFE_INTEGER;
      const bRank = figmaStreetRank.get(bName) ?? Number.MAX_SAFE_INTEGER;
      return aRank - bRank ||
        a.name.localeCompare(b.name, "vi");
    });
  const oldStreetItems: Item[] = (oldMappedStreets.data?.data ?? []).map((s) => ({
    kind: "street" as const,
    id: s.Id,
    name: s.Name.replace(/^đường\s+/i, ""),
    shortName: s.ShortName,
    wardId: s.WardId ?? undefined,
    districtId: s.DistrictId,
    oldWardId: s.OldWardId ?? undefined,
    sub: currentWardSub(s.WardId, s.OldWardId),
    keywords: `${s.Name} ${s.RefKey ?? ""} ${s.Slug ?? ""}`,
    active: isActive(s),
  })).sort((a, b) => {
    const aRank = figmaStreetRank.get(norm(a.name.replace(/^đường\s+/i, ""))) ?? Number.MAX_SAFE_INTEGER;
    const bRank = figmaStreetRank.get(norm(b.name.replace(/^đường\s+/i, ""))) ?? Number.MAX_SAFE_INTEGER;
    return aRank - bRank || a.name.localeCompare(b.name, "vi");
  });

  const districtItems: Item[] = [...provinceDistricts]
    .sort((a, b) => Number(b.Id === districtId) - Number(a.Id === districtId))
    .map((d) => ({
      kind: "district",
      id: d.Id,
      name: d.Name,
      sub: mode === "old" && selectedCurrentProvinceName ? `(${selectedCurrentProvinceName} mới)` : undefined,
      keywords: `${d.Name} ${d.RefKey ?? ""} ${d.Slug ?? ""}`,
      active: isActive(d),
    }));
  const provinceNameById = new Map(provinces.map((province) => {
    const type = province.Type?.trim() ?? "";
    const name = province.Name.trim();
    // Tên thường đã có "Thành phố"/"Tỉnh"; ghép thêm Type sẽ thành "Thành phố Trung Ương Thành phố ...".
    const hasType = /^(thành phố|tỉnh)\s/i.test(name) || norm(name).startsWith(norm(type));
    return [province.Id, type && !hasType ? `${type} ${name}` : name];
  }));
  const searchableWardById = new Map((searchableWards.data?.data ?? []).map((ward) => [ward.Id, ward]));
  const addressSuggestions = streetSearchRows
    .map((street) => {
      const ward = searchableWardById.get(street.WardId ?? -1);
      const provinceName = provinceNameById.get(ward?.ProvinceId ?? -1);
      const wardName = ward?.Name;
      const streetName = street.Name.replace(/^đường\s+/i, "");
      const oldDistrictNames = oldDistrictsByNewWard.get(ward?.Id ?? -1);
      const address = [streetName, wardName, oldDistrictNames, provinceName]
        .filter(Boolean)
        .join(", ");
      return {
        id: street.Id,
        name: streetName,
        wardId: street.WardId,
        provinceId: ward?.ProvinceId,
        address,
        keywords: `${address} ${street.RefKey ?? ""} ${street.Slug ?? ""}`,
      };
    })
    .filter((item) => q && normalizeAddressSearch(item.keywords).includes(q))
    // Same street names repeat nationwide: show the selected province first.
    .sort((x, y) => Number(y.provinceId === provinceId) - Number(x.provinceId === provinceId))
    .slice(0, 8);
  type Suggestion = { id: string; name: string; address: string; wardId?: number | null; provinceId?: number };
  const unitSuggestions: Suggestion[] = [
    ...provinces.map((province) => ({
      id: `province-${province.Id}`,
      name: "Tỉnh/Thành phố",
      provinceId: province.Id,
      address: provinceNameById.get(province.Id) ?? province.Name,
    })),
    ...(searchableWards.data?.data ?? []).map((ward) => ({
      id: `ward-${ward.Id}`,
      name: "Phường/Xã",
      wardId: ward.Id,
      provinceId: ward.ProvinceId,
      address: [ward.Name, provinceNameById.get(ward.ProvinceId ?? -1)].filter(Boolean).join(", "),
    })),
  ];
  const dropdownSuggestions: Suggestion[] = [
    // Khớp theo tên đơn vị, không theo phần tỉnh đi kèm, để gõ tên tỉnh không ra hàng loạt phường.
    ...unitSuggestions
      .filter((item) => q && normalizeAddressSearch(item.address.split(",")[0]).includes(q))
      .slice(0, 5),
    ...addressSuggestions.map((item) => ({ ...item, id: `street-${item.id}` })),
  ].slice(0, 8);
  const matchedSearchProvinceIds = new Set(
    addressSuggestions.flatMap((item) => item.provinceId ? [item.provinceId] : [])
  );
  const matchedSearchWardIds = new Set(
    addressSuggestions.flatMap((item) => item.wardId ? [item.wardId] : [])
  );
  const matchedSearchWardItems: Item[] = [...matchedSearchWardIds].flatMap((id) => {
    const ward = searchableWardById.get(id);
    if (!ward) return [];
    const oldDistrictName = oldDistrictsByNewWard.get(id);
    return [{
      kind: "ward" as const,
      id,
      name: ward.Name,
      oldDistrictId: ward.DistrictId,
      sub: oldDistrictName ? `(${oldDistrictName} cũ)` : undefined,
      keywords: `${ward.Name} ${ward.RefKey ?? ""} ${ward.Slug ?? ""} ${oldDistrictName ?? ""}`,
      active: isActive(ward),
    }];
  });
  const searchableStreetById = new Map(
    streetSearchRows.map((street) => [street.Id, street]),
  );
  const matchedSearchStreetItems: Item[] = addressSuggestions.flatMap((suggestion) => {
    const street = searchableStreetById.get(suggestion.id);
    if (!street) return [];
    const oldWard = street.OldWardId ? oldWardById.get(street.OldWardId) : undefined;
    return [{
      kind: "street" as const,
      id: street.Id,
      name: street.Name.replace(/^đường\s+/i, ""),
      shortName: street.ShortName,
      wardId: street.WardId ?? undefined,
      districtId: street.DistrictId,
      oldWardId: street.OldWardId ?? undefined,
      sub: oldWard ? `(${oldWard.OldWardName} cũ)` : undefined,
      keywords: `${suggestion.address} ${street.RefKey ?? ""} ${street.Slug ?? ""}`,
      active: isActive(street),
    }];
  });
  const displayedNewWardItems = q ? matchedSearchWardItems : newWardItems;
  const displayedStreetItems = q ? matchedSearchStreetItems : streetItems;

  return (
    <div className="address-manager-page relative flex min-h-0 flex-col overflow-hidden bg-[#fbfbfd] font-[Inter,sans-serif]">
      <div className="address-manager-toolbar flex items-center justify-between gap-4">
        <h1 className="whitespace-nowrap text-2xl font-bold leading-8 text-[#0a0a0a]">
          QUẢN LÝ ĐỊA GIỚI HÀNH CHÍNH
        </h1>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 pl-4 max-md:flex-wrap">
          <div className="relative w-[600px] max-w-full max-md:w-full">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#737373]"
            />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchSuggestionsOpen(true);
              }}
              onFocus={() => setSearchSuggestionsOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSearchSuggestionsOpen(false);
              }}
              placeholder="Tìm kiếm địa chỉ"
              className="h-10 rounded-[10px] border-[#e5e5e5] bg-white pl-9 pr-3 text-sm font-medium placeholder:text-[#737373] focus:border-[#0688f0] focus:ring-2 focus:ring-[#0688f0]/20 focus-visible:border-[#0688f0] focus-visible:ring-2 focus-visible:ring-[#0688f0]/20"
            />
            {searchSuggestionsOpen && query.trim() && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border border-[#e5e5e5] bg-white shadow-lg">
                {dropdownSuggestions.length ? (
                  <ul className="max-h-72 overflow-y-auto p-1">
                    {dropdownSuggestions.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            if (item.provinceId) setProvinceId(item.provinceId);
                            if (item.wardId) setPendingSearchWardId(item.wardId);
                            setMode("new");
                            setQuery("");
                            setSearchSuggestionsOpen(false);
                          }}
                          className="flex w-full flex-col gap-0.5 rounded-md px-3 py-2 text-left hover:bg-[#eff6ff] focus-visible:bg-[#eff6ff] focus-visible:outline-none"
                        >
                          <span className="text-sm font-semibold text-[#171717]">{item.address}</span>
                          <span className="text-xs text-[#737373]">{item.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-3 py-3 text-sm text-[#737373]">Không tìm thấy địa chỉ phù hợp</p>
                )}
              </div>
            )}
          </div>
          <StreetProposalQueue />
          <button
            type="button"
            onClick={() => addNew()}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] bg-[#0688f0] px-4 text-base font-medium text-white transition-colors hover:bg-[#0d74ce] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0688f0]/40"
          >
            <Plus size={15} aria-hidden="true" />
            Thêm mới
          </button>
        </div>
      </div>

      <div className="address-manager-mode-bar flex flex-wrap items-center gap-3 bg-[#f5f5f5] py-3 pl-6 pr-4">
        <div className="flex min-w-px flex-1 items-center gap-3">
          <span className="size-2 shrink-0 rounded-full bg-black" />
          <p className="flex-1 text-base font-medium leading-6 text-[#0a0a0a]">
            {mode === "new"
              ? "Sơ đồ 3 Cấp Địa giới Hành chính Việt Nam (Tỉnh/Thành ➔ Phường/Xã ➔ Đường) hiển thị đồng bộ"
              : "Sơ đồ 4 Cấp Địa giới Hành chính Việt Nam (Tỉnh/Thành ➔ Quận/Huyện ➔ Phường/Xã ➔ Đường) hiển thị đồng bộ"}
          </p>
        </div>
        <Tabs
          value={mode}
          onValueChange={(value) => {
            const nextMode = value as AddressMode;
            setMode(nextMode);
            setDistrictQuery("");
            setWardQuery("");
            setStreetQuery("");
            if (nextMode === "old") {
              const code = defaultLegacyProvinceCode(provinceId);
              setOldProvinceCode(code);
              const parentProvinceId = districts.find(
                (district) => getLegacyProvinceCode(district.RefKey) === code
              )?.ProvinceId;
              if (parentProvinceId) setProvinceId(parentProvinceId);
            } else {
              setOldProvinceCode(undefined);
            }
          }}
        >
          <TabsList className="h-9 rounded-[10px] bg-[#e5e5e5] p-[3px]">
            <TabsTrigger
              value="new"
              className="h-7 rounded-lg px-2 py-0 text-sm data-[state=active]:bg-white data-[state=active]:text-[#0a0a0a] data-[state=active]:shadow-sm focus-visible:ring-2 focus-visible:ring-[#0688f0]/30"
            >
              Sau sáp nhập
            </TabsTrigger>
          <TabsTrigger value="old" className="h-7 rounded-lg px-2 py-0 text-sm data-[state=active]:bg-white data-[state=active]:text-[#0a0a0a] data-[state=active]:shadow-sm focus-visible:ring-2 focus-visible:ring-[#0688f0]/30">
              Trước sáp nhập
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="address-manager-columns flex min-h-0 flex-1 gap-4">
        <Column
          title={mode === "old" ? "TỈNH/THÀNH PHỐ (cũ)" : "TỈNH/THÀNH PHỐ"}
          items={(mode === "old" ? oldProvinceItems : provinceItems)
            .filter((item) => keep(item) && matchesColumnQuery(item, provinceQuery))}
          searchValue={provinceQuery}
          onSearch={setProvinceQuery}
          selectedId={mode === "old" ? -Number(oldProvinceCode) : provinceId}
          onAdd={mode === "new" ? () => addNew("province") : undefined}
          onEdit={mode === "new" ? (item) => {
            setEditTarget(item);
            setCreateKind(item.kind);
            setModalOpen(true);
          } : undefined}
          onDelete={mode === "new" ? setConfirmTarget : undefined}
          onSelect={(id) => {
            if (mode === "old") {
              const code = String(Math.abs(id)).padStart(2, "0");
              setOldProvinceCode(code);
              const parentProvinceId = districts.find(
                (district) => getLegacyProvinceCode(district.RefKey) === code
              )?.ProvinceId;
              if (parentProvinceId) setProvinceId(parentProvinceId);
            } else {
              setProvinceId(id);
            }
            setDistrictId(undefined);
            setWardId(undefined);
            setDistrictQuery("");
            setWardQuery("");
            setStreetQuery("");
          }}
        />
        {mode === "new" ? (
          <>
            <Column
              onAdd={() => addNew("ward")}
              onEdit={(item) => {
                setEditTarget(item);
                setCreateKind(item.kind);
                setModalOpen(true);
              }}
              onDelete={setConfirmTarget}
              title="PHƯỜNG/XÃ (mới)"
              items={displayedNewWardItems.filter((item) => keep(item) && matchesColumnQuery(item, wardQuery))}
              searchValue={wardQuery}
              onSearch={setWardQuery}
              selectedId={q ? undefined : effectiveWardId}
              onSelect={(id) => {
                setWardId(id);
                setStreetQuery("");
              }}
              loading={newWards.isLoading}
            />
            <Column
              onAdd={() => addNew("street")}
              onEdit={(item) => {
                setEditTarget(item);
                setCreateKind("street");
                setModalOpen(true);
              }}
              onDelete={setConfirmTarget}
              title="ĐƯỜNG"
              items={displayedStreetItems.filter((item) => keep(item) && matchesColumnQuery(item, streetQuery))}
              searchValue={streetQuery}
              onSearch={setStreetQuery}
              loading={newStreets.isLoading}
              emptyMessage="Chưa có thông tin hiển thị"
            />
          </>
        ) : (
          <>
            <Column
              onAdd={() => addNew("district")}
              onEdit={(item) => {
                setEditTarget(item);
                setCreateKind(item.kind);
                setModalOpen(true);
              }}
              onDelete={setConfirmTarget}
              title="QUẬN/HUYỆN (cũ)"
              items={districtItems.filter((item) => keep(item) && matchesColumnQuery(item, districtQuery))}
              searchValue={districtQuery}
              onSearch={setDistrictQuery}
              selectedId={districtId}
              loading={oldDistricts.isLoading}
              onSelect={(id) => {
                setDistrictId(id);
                setWardId(undefined);
                setWardQuery("");
                setStreetQuery("");
              }}
            />
            <Column
              onAdd={() => addNew("ward")}
              onEdit={(item) => {
                setEditTarget(item);
                setCreateKind(item.kind);
                setModalOpen(true);
              }}
              onDelete={setConfirmTarget}
              title="PHƯỜNG/XÃ (cũ)"
              items={wardItems(oldWards.data, false)
                .sort((a, b) => {
                  const figmaWardOrder = [
                    "phường bến nghé",
                    "phường bến thành",
                    "phường cầu kho",
                    "phường cầu ông lãnh",
                    "phường cô giang",
                    "phường đa kao",
                    "phường nguyễn cư trinh",
                    "phường phạm ngũ lão",
                    "phường tân định",
                    "phường nguyễn thái bình",
                  ];
                  const aRank = figmaWardOrder.indexOf(norm(a.name));
                  const bRank = figmaWardOrder.indexOf(norm(b.name));
                  return (aRank < 0 ? Number.MAX_SAFE_INTEGER : aRank) -
                    (bRank < 0 ? Number.MAX_SAFE_INTEGER : bRank);
                })
                .filter((item) => keep(item) && matchesColumnQuery(item, wardQuery))}
              searchValue={wardQuery}
              onSearch={setWardQuery}
              selectedId={effectiveWardId}
              onSelect={(id) => {
                setWardId(id);
                setStreetQuery("");
              }}
              loading={oldWards.isLoading}
            />
            <Column
              onAdd={() => addNew("street")}
              onDelete={setConfirmTarget}
              onEdit={(item) => {
                setEditTarget(item);
                setCreateKind(item.kind);
                setModalOpen(true);
              }}
              title="ĐƯỜNG"
              items={oldStreetItems.filter((item) => keep(item) && matchesColumnQuery(item, streetQuery))}
              searchValue={streetQuery}
              onSearch={setStreetQuery}
              loading={oldMappedStreets.isLoading}
            />
          </>
        )}
      </div>

      <AddressModal
        open={modalOpen}
        mode={mode}
        intent={editTarget ? "edit" : "create"}
        initialProvince={editTarget?.kind === "province" ? { id: editTarget.id, name: editTarget.name.replace(/^(Tỉnh|Thành phố)\s+/, "") } : undefined}
        initialDistrict={editTarget?.kind === "district" ? { id: editTarget.id, name: editTarget.name } : undefined}
        initialWard={editTarget?.kind === "ward" ? { id: editTarget.id, name: editTarget.name, oldDistrictId: editTarget.oldDistrictId, newWardId: editTarget.newWardId } : undefined}
        initialStreet={editTarget?.kind === "street" ? { id: editTarget.id, name: editTarget.name, shortName: editTarget.shortName, wardId: mode === "new" ? editTarget.wardId ?? wardId : undefined, oldWardId: editTarget.oldWardId, districtId: editTarget.districtId ?? districtId ?? 0 } : undefined}
        createKind={createKind}
        legacyProvinceCode={mode === "old" ? oldProvinceCode : undefined}
        selectedWardId={editTarget?.kind === "street" && mode === "old" ? undefined : editTarget?.kind === "street" ? editTarget.wardId ?? effectiveWardId : effectiveWardId}
        selectedMappedWardId={oldWardMerge?.NewWardId}
        selectedOldDistrictId={editTarget?.kind === "street" ? editTarget.districtId ?? districtId : editTarget?.kind === "ward" ? editTarget.oldDistrictId : mode === "old" ? districtId : newWardItems.find((item) => item.id === wardId)?.oldDistrictId}
        selectedDistrictId={districtId}
        provinceId={provinceId}
        provinceName={mode === "old" && selectedOldProvinceItem
          ? `${selectedOldProvinceItem.name} (cũ) — thuộc ${selectedCurrentProvinceName ?? "tỉnh/thành hiện hành"}`
          : selectedCurrentProvinceName}
        provinceOptions={modalProvinceOptions}
        onProvinceChange={(id) => {
          setProvinceId(id);
          setDistrictId(undefined);
          setWardId(undefined);
          setDistrictQuery("");
          setWardQuery("");
          setStreetQuery("");
        }}
        oldDistricts={[
          ...provinceDistricts.map((d) => ({ id: d.Id, name: d.Name })),
          // Phường mới đang gắn vào quận "lưu trữ" không nằm trong danh sách: thêm mục mang tên quận cũ
          // (lấy từ bảng sáp nhập) để ô không trống, giữ nguyên DistrictId khi lưu.
          ...(editTarget?.kind === "ward" && editTarget.oldDistrictId &&
          !provinceDistricts.some((d) => d.Id === editTarget.oldDistrictId) &&
          oldDistrictsByNewWard.has(editTarget.id)
            ? [{ id: editTarget.oldDistrictId, name: oldDistrictsByNewWard.get(editTarget.id)! }]
            : []),
        ]}
        onClose={() => setModalOpen(false)}
        onSaved={() => {
          setModalOpen(false);
          setEditTarget(undefined);
          void init({ force: true });
          void mutate((key) => Array.isArray(key) && String(key[0]).startsWith("addr-"));
        }}
      />
      <AlertDialog open={Boolean(confirmTarget)} onOpenChange={(open) => !open && setConfirmTarget(undefined)}>
        <AlertDialogContent className="max-w-[520px] rounded-2xl">
          <AlertDialogCancel aria-label="Đóng" className="absolute right-4 top-3 m-0 size-8 border-0 p-0 shadow-none">
            <X className="size-5" aria-hidden="true" />
          </AlertDialogCancel>
          <AlertDialogTitle className="-mx-6 -mt-2 border-b border-[#f0f0f0] px-6 pb-4 text-base font-bold uppercase">
            Xoá {confirmTarget && { province: "tỉnh/thành phố", district: "quận/huyện", ward: "phường/xã", street: "tên đường" }[confirmTarget.kind]}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-[#262626]">
            Bạn có chắc chắn muốn xoá {confirmTarget && { province: "tỉnh/thành phố", district: "quận/huyện", ward: "phường/xã", street: "đường" }[confirmTarget.kind]} <span className="text-[#dc3e42]">&quot;{confirmTarget?.name}&quot;</span> ?
            <span className="mt-6 block">
              Dữ liệu {confirmTarget && { province: "tỉnh/thành phố", district: "quận/huyện", ward: "phường/xã", street: "tuyến đường" }[confirmTarget.kind]} này sẽ bị xoá vĩnh viễn khỏi hệ thống và có thể ảnh hưởng đến các thông tin liên quan.
            </span>
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Huỷ</AlertDialogCancel>
            <AlertDialogAction
              className="bg-[#ef4444] text-white hover:bg-[#dc3e42]"
              onClick={() => confirmTarget && void deleteItem(confirmTarget)}
            >
              Xoá
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(undefined)}>
        <DialogContent className="gap-0 rounded-lg p-0 sm:max-w-[520px]">
          <div className="flex min-h-10 items-center justify-between border-b border-[#f0f0f0] px-3 py-2">
            <DialogTitle className="text-base font-bold text-[#262626]">LỖI KIỂM TRA RÀNG BUỘC</DialogTitle>
            <DialogDescription className="sr-only">Không thể xóa địa giới đang được sử dụng</DialogDescription>
          </div>
          <div className="px-3 py-3">
            <p className="text-sm leading-5 text-[#262626]">
              Không thể xóa đơn vị hành chính <span className="text-[#dc3e42]">&quot;{deleteTarget?.name}&quot;</span>
            </p>
            <div className="mt-2 rounded-md border border-[#ffccc7] bg-[#fff2f0] px-3 py-3 text-sm leading-5 text-[#dc3e42]">
              <div className="mb-2 font-semibold">Chi tiết lỗi nghiệp vụ hệ thống:</div>
              Đơn vị &quot;{deleteTarget?.name}&quot; đang được sử dụng trong hệ thống (gắn liền với dữ liệu Khách hàng, Bất động sản hiện hữu). Không thể thực hiện xóa để tránh mâu thuẫn dữ liệu.
            </div>
          </div>
          <div className="flex justify-end border-t border-[#f0f0f0] px-3 py-2">
            <button type="button" onClick={() => setDeleteTarget(undefined)} className="rounded-md border border-[#d9d9d9] bg-white px-3 py-1.5 text-sm font-medium text-[#262626]">Đã hiểu</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
