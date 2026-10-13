import React from 'react';
import { PackageSearch } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No items found',
  description = 'Try refining your search keywords or switching filters.',
  actionLabel = 'Reset Filters',
  onAction,
}) => {
  return (
    <div className="w-full py-16 px-4 flex flex-col items-center justify-center text-center bg-white border border-[#E5E7EB] rounded-xl my-6">
      <div className="w-14 h-14 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mb-4">
        <PackageSearch className="w-7 h-7 stroke-[1.5]" />
      </div>
      <h3 className="text-base font-semibold text-[#171717]">{title}</h3>
      <p className="text-sm text-[#6B7280] max-w-sm mt-1 mb-6 leading-relaxed">
        {description}
      </p>
      {onAction && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
