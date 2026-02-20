import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const ProductCardSkeleton = () => {
  return (
    <Card className="flex flex-col overflow-hidden rounded-[2rem] border-none shadow-sm animate-fade-in-up bg-white dark:bg-zinc-900/50">
      <Skeleton className="w-full h-64 md:h-72 rounded-t-[2rem]" />
      <div className="p-4 md:p-6 flex-grow flex flex-col space-y-4">
        <div className="space-y-2">
            <Skeleton className="h-6 w-3/4 rounded-lg" />
            <Skeleton className="h-6 w-1/2 rounded-lg" />
        </div>
        <div className="flex justify-between items-end mt-auto">
          <div className="space-y-2">
            <Skeleton className="h-3 w-16 rounded-md" /> {/* Sale price skeleton */}
            <Skeleton className="h-8 w-24 rounded-lg" /> {/* Main price skeleton */}
          </div>
          <Skeleton className="h-10 w-10 md:h-12 md:w-12 rounded-full" />
        </div>
      </div>
    </Card>
  );
};
