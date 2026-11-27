import React from "react";

export const Skeleton: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`bg-gray-200/80 animate-pulse rounded ${className}`} />
);

export const StatCardSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {[1, 2, 3].map((card) => (
      <div
        key={card}
        className="bg-white shadow shadow-gray-300 rounded overflow-hidden p-5 border border-gray-200 flex flex-col justify-between"
      >
        <div className="space-y-1 mb-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-56" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded p-3 bg-gray-50 border border-gray-100 flex flex-col space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="w-7 h-7 rounded" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-2.5 w-24" />
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const ChartCardSkeleton: React.FC<{ title?: string }> = () => (
  <div className="bg-white shadow shadow-gray-300 rounded overflow-hidden p-6 border border-gray-200 space-y-4">
    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
      <div className="flex items-center gap-2">
        <Skeleton className="w-8 h-8 rounded shrink-0" />
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-48" />
          <Skeleton className="h-2.5 w-36" />
        </div>
      </div>
      <Skeleton className="h-4 w-20" />
    </div>
    <Skeleton className="h-60 w-full" />
  </div>
);

export const TableRowsSkeleton: React.FC<{ rows?: number; cols?: number }> = ({
  rows = 5,
  cols = 5,
}) => (
  <div className="divide-y divide-gray-100">
    {Array.from({ length: rows }).map((_, rIdx) => (
      <div key={rIdx} className="px-4 py-3.5 flex items-center justify-between gap-4">
        {Array.from({ length: cols }).map((_, cIdx) => (
          <Skeleton
            key={cIdx}
            className={`h-3.5 ${
              cIdx === 0
                ? "w-16"
                : cIdx === 1
                ? "w-40 flex-1"
                : cIdx === 2
                ? "w-24"
                : "w-20"
            }`}
          />
        ))}
      </div>
    ))}
  </div>
);
