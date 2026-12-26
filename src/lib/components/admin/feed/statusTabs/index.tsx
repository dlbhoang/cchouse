import { Button } from "antd";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ICountItem } from "@/lib/interfaces/base/ICountStatus";
import { useAdminContext } from "@/lib/stored";

type Props = {
  activeKey?: string;
  defaultActiveKey?: string;
  counts: ICountItem[];
  hidePricing?: boolean;
  onChange: (key: string) => void;
};
const FeedStatusTabs = ({ activeKey, defaultActiveKey, counts, hidePricing, onChange }: Props) => {
  const { data: session } = useSession();
  const router = useRouter();
  const { enumList } = useAdminContext();

  const selectedKey = activeKey ?? defaultActiveKey ?? "0";
  const items = [...enumList.StatusBase]
    .sort((left, right) => left.Value - right.Value)
    .map((item) => ({
      key: item.Value.toString(),
      label: `${item.Value === 0 ? "Chờ duyệt" : item.Name} (${counts.find((count) => count.Id === item.Value)?.Count ?? 0})`,
    }));

  return (
    <div className="feed-status-tabs">
      <div className="feed-status-pills" role="tablist" aria-label="Trạng thái tin đăng">
        {items.map((item) => (
          <button
            type="button"
            role="tab"
            aria-selected={selectedKey === item.key}
            className={selectedKey === item.key ? "is-active" : ""}
            key={item.key}
            onClick={() => onChange(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {!hidePricing && [1, 2].includes(session?.user.RoleId ?? 0) && (
        <Button onClick={() => router.push(AppRoutes.feedPricing.url)}>
          Biểu phí
        </Button>
      )}
    </div>
  );
};

export default FeedStatusTabs;
