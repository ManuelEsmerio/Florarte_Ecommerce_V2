
import { Flower } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: number;
  className?: string;
}

export const LoadingSpinner = ({ size = 48, className }: LoadingSpinnerProps) => {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
      <Flower className="animate-spin text-primary" style={{ width: size, height: size }} />
      <p className="text-muted-foreground">Cargando...</p>
    </div>
  );
};
