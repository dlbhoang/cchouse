import { Skeleton } from "@/components/ui/skeleton";

// Hiện ngay khi bấm menu, thay vì giữ trang cũ đứng im trong lúc server dựng trang mới.
export default function AdminLoading() {
  return (
    <div className="p-6" role="status" aria-busy="true" aria-label="Đang tải trang">
      <div className="rounded-[10px] border bg-white p-6">
        <div className="mb-6 flex flex-wrap gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-48 rounded-[10px]" />
          ))}
        </div>
        <Skeleton className="mb-4 h-8 w-64" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
