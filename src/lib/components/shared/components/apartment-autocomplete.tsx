import { AutoComplete as LucideAutoComplete } from "@/lib/components/antd-lucide";
import { type AutoCompleteProps, Button } from "antd";
import type { DefaultOptionType } from "antd/es/select";
import { useRef, useState } from "react";
import apartmentApi from "@/services/api/apartment/apartmentApi";
import type { IApartmentResponse } from "@/services/api/apartment/IApartment";

type CustomOption = DefaultOptionType & { item: IApartmentResponse };

const ApartmentAutoComplete = (props: AutoCompleteProps) => {
  const [options, setOptions] = useState<CustomOption[]>([]);
  // Tên vừa tìm mà không có dự án nào khớp.
  const [missing, setMissing] = useState("");
  const [sending, setSending] = useState(false);
  const latest = useRef("");

  const handleSearch = async (value: string) => {
    const name = value.trim();
    latest.current = name;
    setMissing("");
    if (!name) {
      setOptions([]);
      return;
    }

    const result = await apartmentApi.get({
      pageIndex: 1,
      pageSize: 5,
      search: name,
    });
    if (latest.current !== name) return;
    const found = result.data ?? [];
    setOptions(
      found.map<CustomOption>((item) => ({
        label: item.Name,
        value: item.Name,
        item: item,
      }))
    );
    if (found.length === 0) setMissing(name);
  };

  const requestProject = async () => {
    setSending(true);
    try {
      await apartmentApi.requestProject(missing);
    } catch {
      // axiosClient đã hiện thông báo thành công/lỗi.
    } finally {
      setSending(false);
    }
  };

  return (
    <LucideAutoComplete
      {...props}
      options={options}
      placeholder="Nhập tên chung cư"
      onSearch={handleSearch}
      notFoundContent={
        missing ? (
          <>
            Không tìm thấy dự án cần đăng tin,
            {/* Giữ focus ở ô nhập, nếu không danh sách đóng trước khi bấm được. */}
            <Button type="link" size="small" loading={sending} onMouseDown={(e) => e.preventDefault()} onClick={requestProject}>
              YÊU CẦU THÊM DỰ ÁN &gt;&gt;
            </Button>
          </>
        ) : null
      }
    />
  );
};

export default ApartmentAutoComplete;
