import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const ProductCardSkeleton = () => {
  return (
    <Card className="flex flex-col overflow-hidden rounded-lg animate-fade-in-up">
      <Skeleton className="w-full aspect-square" />
      <div className="p-4 flex-grow flex flex-col">
        <Skeleton className="h-6 w-3/4 mb-4" />
        <div className="flex justify-between items-center mt-auto">
          <div className="space-y-2">
            <Skeleton className="h-7 w-20" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-10 w-1/4" />
        </div>
      </div>
    </Card>
  );
};
