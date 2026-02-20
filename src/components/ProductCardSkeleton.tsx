import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const ProductCardSkeleton = () => {
  return (
    <Card className="flex flex-col overflow-hidden rounded-[2rem] border-none shadow-sm animate-fade-in-up bg-white dark:bg-zinc-900/50">
      <Skeleton className="w-full aspect-square rounded-[2rem]" />
      <div className="p-6 flex-grow flex flex-col space-y-4">
        <Skeleton className="h-7 w-3/4 rounded-lg" />
        <div className="flex justify-between items-center mt-auto">
          <div className="space-y-2">
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
          <Skeleton className="h-12 w-12 rounded-full" />
        </div>
      </div>
    </Card>
  );
};
