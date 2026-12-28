import {
  Dropdown,
  Form,
  type FormInstance,
  Input,
  Space,
} from "antd";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { SpeechToText } from "@/lib/components/shared/SpeechToText";
import "./adv-prop-search.css";
import { CombineAddress } from "@/lib/core/utils/myFormat";
import { usePropStore } from "@/lib/stored";
import propertyApi from "@/services/api/property/propertyApi";

type Props = {
  form: FormInstance;
  placeholder: string;
  handleRefresh: () => void;
  onFocus?: () => void;
  showVoice?: boolean;
  dropdownAlignOffset?: [number, number];
  /** Gợi ý lấy từ kho nhà phố; tắt ở danh sách căn hộ. */
  suggest?: boolean;
};

type SuggestItem = {
  key: number | string;
  label: string;
  onClick?: () => void;
};

export const AdvPropSearch = ({
  form,
  placeholder,
  handleRefresh,
  showVoice = true,
  dropdownAlignOffset,
  suggest = true,
}: Props) => {
  const [openDropdown, setOpenDropdown] = useState(false);
  const [suggestItems, setSuggestItems] = useState<SuggestItem[]>([]);
  const [recentItems, setRecentItems] = useState<SuggestItem[]>([]);

  const searchWatch = Form.useWatch("search", form);
  const transTypeWatch = Form.useWatch("TransType", form);
  const statusWatch = Form.useWatch("Status", form);

  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const { recentData, onRecentDataChange } = usePropStore();

  const handleSelect = (e: any) => {
    form.setFieldValue(
      "search",
      `${e.PropAddress.AddressNumber} ${e.PropAddress.StreetName}`
    );
    onRecentDataChange(e);
    setOpenDropdown(false);
    form.submit();
  };

  const handleTypingTimeout = async (val?: string) => {
    setIsTyping(true);

    try {
      if (val) {
        const result = await propertyApi.get({
          pageIndex: 1,
          pageSize: 5,
          TransType: transTypeWatch,
          Status: statusWatch,
          search: val,
        });

        const resultItems: SuggestItem[] =
          result?.data?.length > 0
            ? result.data.map((e) => ({
                key: e.Id,
                label: CombineAddress(e.PropAddress),
                onClick: () => handleSelect(e),
              }))
            : [];

        setSuggestItems(resultItems);
      } else {
        setSuggestItems([]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (!suggest) return;
    const timeoutId = setTimeout(() => handleTypingTimeout(searchWatch), 1000);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchWatch]);

  useEffect(() => {
    const items: SuggestItem[] =
      recentData?.length > 0
        ? recentData.map((e) => ({
            key: e.Id,
            label: CombineAddress(e.PropAddress),
            onClick: () => handleSelect(e),
          }))
        : [];
    setRecentItems(items);
  }, [recentData]);

  const dropdownContent = (
    <div
      className="adv-prop-search-dropdown-panel"
      // giữ focus ở ô tìm kiếm khi bấm gợi ý, để onBlur không đóng panel trước khi onClick chạy
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="adv-prop-search-dropdown-body">
        {/* Cột trái: Gợi ý tìm kiếm */}
        <div className="adv-prop-search-column">
          <div className="adv-prop-search-column-title">
            Gợi ý tìm kiếm
          </div>
          {suggestItems.length === 0 ? (
            <div
              className={`adv-prop-search-empty${!searchWatch && !isTyping ? " is-empty" : ""}`}
            >
              {isTyping ? "Đang tìm..." : !searchWatch ? "Trống" : "Không tìm thấy dữ liệu"}
            </div>
          ) : (
            suggestItems.slice(0, 5).map((item) => (
              <div
                key={item.key}
                onClick={item.onClick}
                className="adv-prop-search-option"
              >
                <span className="adv-prop-search-option-label">{item.label}</span>
              </div>
            ))
          )}
        </div>

        {/* Cột phải: Xem gần đây */}
        <div className="adv-prop-search-column">
          <div className="adv-prop-search-column-title">
            Xem gần đây
          </div>
          {recentItems.length === 0 ? (
            <div className="adv-prop-search-empty is-empty">
              Trống
            </div>
          ) : (
            <div className="adv-prop-search-recent-list">
              {recentItems.map((item) => (
                <div
                  key={item.key}
                  onClick={item.onClick}
                  className="adv-prop-search-option"
                >
                  <span
                    className="adv-prop-search-history-icon"
                    aria-hidden="true"
                  />
                  <span className="adv-prop-search-option-label">{item.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="adv-prop-search-scroll-indicator" aria-hidden="true" />
      </div>

    </div>
  );

  return (
    <Dropdown
      open={suggest && openDropdown}
      // Tự điều khiển: trigger "click" của antd đảo trạng thái mỗi lần bấm nên bấm lại vào ô đang mở là bị đóng.
      trigger={[]}
      overlayClassName="adv-prop-search-dropdown"
      popupRender={() => dropdownContent}
      overlayStyle={{
        width: "min(640px, calc(var(--app-vw100) - 24px))", // vừa nội dung 2 cột, không tràn màn hẹp
      }}
      align={
        dropdownAlignOffset ? { offset: dropdownAlignOffset } : undefined
      }
    >
      {/* Dropdown cần một phần tử DOM thật để neo; bọc thẳng Form.Item noStyle thì popup không được căn và nằm ngoài màn hình. */}
      <div style={{ width: "100%" }}>
      <Form.Item name="search" noStyle>
        <Space.Compact style={{ width: "100%" }}>
          <Input
            placeholder={
              isListening ? ".....đang nhận diện giọng nói" : placeholder
            }
            value={searchWatch}
            onPressEnter={() => form.submit()}
            onFocus={() => setOpenDropdown(true)}
            onClick={() => setOpenDropdown(true)}
            onBlur={() => setOpenDropdown(false)}
            onChange={(e) => form.setFieldValue("search", e.target.value)}
            prefix={
              showVoice ? (
                <SpeechToText
                  onTranscriptChange={(text) => {
                    form.setFieldValue("search", text);
                  }}
                  onListeningChange={setIsListening}
                />
              ) : (
                <Search size={16} />
              )
            }
            className="adv-search-input"
            style={{ height: 40 }}
          />

          <style>{`
            .adv-search-input {
              border-radius: 10px !important;
            }

            .adv-search-input:hover,
            .adv-search-input:focus,
            .adv-search-input-focused {
              border: none !important;
              box-shadow: none !important;
            }
          `}</style>
        </Space.Compact>
      </Form.Item>
      </div>
    </Dropdown>
  );
};
