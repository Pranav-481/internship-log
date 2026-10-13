import React from 'react';

export const LoadingState: React.FC<{ count?: number; message?: string }> = ({
  count = 6,
  message = 'Loading catalog...',
}) => {
  return (
    <div className="w-full py-8">
      {message && (
        <div className="flex items-center justify-between mb-6">
          <div className="h-4 w-32 bg-slate-200 animate-pulse rounded"></div>
          <div className="h-4 w-20 bg-slate-200 animate-pulse rounded"></div>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden p-4 space-y-4 shadow-xs"
          >
            <div className="w-full aspect-square bg-slate-100 rounded-lg animate-pulse" />
            <div className="space-y-2">
              <div className="h-3 w-20 bg-slate-200 animate-pulse rounded" />
              <div className="h-4 w-4/5 bg-slate-200 animate-pulse rounded" />
              <div className="h-4 w-1/3 bg-slate-200 animate-pulse rounded pt-2" />
            </div>
            <div className="h-9 w-full bg-slate-100 animate-pulse rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
};
