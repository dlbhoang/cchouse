"use client";
import { Pagination } from "antd";
import type { ColumnsType, ColumnType } from "antd/es/table";
import { type Key, type ReactNode, useState } from "react";
import "./mobile-cards.css";

type Col<T> = ColumnType<T> & { children?: ColumnsType<T> };

const flatten = <T,>(cols: ColumnsType<T>): Col<T>[] =>
  (cols as Col<T>[]).flatMap((c) => (c.children ? flatten(c.children) : [c]));

const valueOf = (record: any, dataIndex: ColumnType<any>["dataIndex"]) =>
  dataIndex == null
    ? undefined
    : (Array.isArray(dataIndex) ? dataIndex : [dataIndex]).reduce((v: any, k) => v?.[k as any], record);

const cell = <T,>(c: Col<T>, record: T, i: number): ReactNode => {
  const v = valueOf(record, c.dataIndex);
  const out = c.render ? c.render(v, record, i) : v;
  // render có thể trả về { children, props } (rowSpan của antd).
  return out && typeof out === "object" && "children" in (out as any) && "props" in (out as any)
    ? (out as any).children
    : (out as ReactNode);
};

const ACTION_TITLE = /^(Thao tác|Chức năng|Hành động|Tác vụ|Chi tiết)$/i;

const isWide = (c: ColumnType<any>, v: ReactNode) =>
  Number(c.width) >= 200 || (typeof v === "string" && v.length > 22);

/** Dòng bảng thành thẻ cho điện thoại, dùng lại đúng cột của bảng: cột đầu làm tiêu đề, các cột khác xếp lưới 2 cột (bỏ ô trống), cột thao tác ở chân thẻ. */
export default function MobileCards<T>({
  data,
  cols,
  rowKey = "Id",
  onRowClick,
  empty = "Không tìm thấy dữ liệu",
  pageSize,
  expand,
}: {
  data: readonly T[] | undefined;
  cols: ColumnsType<T>;
  rowKey?: string | ((r: T) => Key);
  onRowClick?: (r: T) => void;
  empty?: ReactNode;
  /** Chia trang ngay trên client, cho bảng đang dùng pagination của antd. */
  pageSize?: number;
  /** Nội dung dòng mở rộng (expandedRowRender), hiện trong mục "Chi tiết". */
  expand?: (r: T) => ReactNode;
}) {
  const [page, setPage] = useState(1);
  const all = flatten(cols).filter((c) => !c.hidden);
  // Cột thao tác (không tên, hoặc tên "Thao tác"/"Chức năng"...) đưa xuống chân thẻ.
  const isAction = (c: Col<T>) => !c.title || (typeof c.title === "string" && ACTION_TITLE.test(c.title.trim()));
  const [head, ...rest] = all.filter((c) => !isAction(c));
  const actions = all.filter(isAction);

  if (!data?.length) return <div className="mobile-cards-empty">{empty}</div>;
  const rows = pageSize ? data.slice((page - 1) * pageSize, page * pageSize) : data;

  return (
    <div className="mobile-cards">
      {rows.map((r, i) => {
        const fields = rest
          .map((c) => ({ c, v: cell(c, r, i) }))
          .filter(({ v }) => v !== null && v !== undefined && v !== "" && v !== false);
        return (
          <div
            key={typeof rowKey === "function" ? rowKey(r) : ((r as any)[rowKey] ?? i)}
            className={`mobile-card${onRowClick ? " is-clickable" : ""}`}
            onClick={onRowClick ? () => onRowClick(r) : undefined}
          >
            {head && (
              <div className="mobile-card-head">
                {typeof head.title === "string" && head.title.length <= 14 && (
                  <span className="mobile-card-head-label">{head.title}</span>
                )}
                <div className="mobile-card-head-value">{cell(head, r, i)}</div>
              </div>
            )}
            <div className="mobile-card-grid">
              {fields.map(({ c, v }, j) => (
                <div
                  key={String(c.key ?? c.dataIndex ?? j)}
                  // Cột rộng hoặc chữ dài chiếm cả hàng; còn lại xếp 2 cột cho gọn.
                  className={`mobile-card-field${isWide(c, v) ? " is-wide" : ""}`}
                >
                  <span className="mobile-card-label">{typeof c.title === "function" ? null : (c.title as ReactNode)}</span>
                  <div className="mobile-card-value">{v}</div>
                </div>
              ))}
            </div>
            {expand && (
              <details className="mobile-card-expand" onClick={(e) => e.stopPropagation()}>
                <summary>Chi tiết</summary>
                {expand(r)}
              </details>
            )}
            {actions.length > 0 && (
              <div className="mobile-card-actions" onClick={(e) => e.stopPropagation()}>
                {actions.map((c, j) => (
                  <span key={j}>{cell(c, r, i)}</span>
                ))}
              </div>
            )}
          </div>
        );
      })}
      {pageSize && data.length > pageSize && (
        <Pagination simple align="center" current={page} pageSize={pageSize} total={data.length} onChange={setPage} />
      )}
    </div>
  );
}
