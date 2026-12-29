import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import type { IPropCompare } from "@/lib/interfaces/Property/IPropCompare";
import { usePropStore } from "@/lib/stored/PropStored";
import { compareItems } from "@/lib/stored/PropStored/CompareSlice";

const MAX_COMPARE_ITEMS = 5;

const PropItem = ({
  item,
  toggleCompare,
}: {
  item: IPropCompare;
  toggleCompare: (item: IPropCompare) => void;
}) => {
  return (
    <article className="property-compare-card" role="listitem">
      <Image
        src={item.Image}
        alt={item.DisplayAddress || "Bất động sản"}
        width={80}
        height={80}
        className="property-compare-image"
        unoptimized
      />
      <div className="property-compare-info">
        <p className="property-compare-address">{item.DisplayAddress}</p>
        <div className="property-compare-price">
          <strong>{item.DisplayPrice}</strong>
          {item.PricePerSquareMeter && <span>{item.PricePerSquareMeter}</span>}
        </div>
      </div>
      <button
        type="button"
        className="property-compare-remove"
        aria-label={`Bỏ ${item.DisplayAddress || "bất động sản"} khỏi so sánh`}
        onClick={() => toggleCompare(item)}
      >
        <img src="/property-compare-remove.svg" alt="" aria-hidden="true" />
      </button>
    </article>
  );
};

const EmptyCompareSlot = () => (
  <div className="property-compare-empty-slot" role="listitem">
    <div className="property-compare-add-icon">
      <img src="/property-compare-add.svg" alt="" aria-hidden="true" />
    </div>
    <span>Thêm sản phẩm</span>
  </div>
);

const PropCompare = ({ isUnit = false }: { isUnit?: boolean }) => {
  const router = useRouter();
  const { listCompare: allCompare, toggleCompare, reset, closeCompare } = usePropStore();
  const listCompare = compareItems(allCompare, isUnit);

  return (
    <div className="property-compare-root">
      <section className="property-compare-panel" aria-label="Chọn bất động sản để so sánh">
        <div className="property-compare-heading">
          <div className="property-compare-heading-copy">
            <div className="property-compare-title">
              <h2>CHỌN SO SÁNH BẤT ĐỘNG SẢN:</h2>
              <span>{listCompare.length}/{MAX_COMPARE_ITEMS} BĐS</span>
            </div>
            <div className="property-compare-note">
              <img src="/property-compare-alert.svg" alt="" aria-hidden="true" />
              <p>
                Lưu ý: Người dùng sử dụng tính năng so sánh bất động sản nên cùng phân khúc giá, vị trí, diện tích, khu vực, kết cấu (mức độ sai số không quá lớn).
              </p>
            </div>
          </div>
          <div className="property-compare-actions">
            <Button
              type="button"
              variant="destructive"
              className="property-compare-clear"
              onClick={() => reset(isUnit)}
            >
              Xoá tất cả
            </Button>
            <Button
              type="button"
              className="property-compare-submit"
              onClick={() => {
                closeCompare();
                router.push(isUnit ? AppRoutes.unitCompare.url : AppRoutes.propCompare.url);
              }}
            >
              So sánh
            </Button>
          </div>
        </div>
        <div className="property-compare-grid" role="list">
          {listCompare.map((item) => (
            <PropItem key={item.Id} item={item} toggleCompare={toggleCompare} />
          ))}
          {Array.from(
            { length: Math.max(0, MAX_COMPARE_ITEMS - listCompare.length) },
            (_, index) => <EmptyCompareSlot key={`empty-${index}`} />,
          )}
        </div>
      </section>
    </div>
  );
};

export default PropCompare;
