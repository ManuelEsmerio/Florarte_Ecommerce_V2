
"use client"

import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { CheckCircle, AlertCircle, AlertTriangle, XCircle } from "lucide-react"
import { Progress } from "./progress"
import { useEffect, useState, useRef } from "react"

const iconMap = {
  success: <CheckCircle className="h-6 w-6 text-current" />,
  destructive: <XCircle className="h-6 w-6 text-current" />,
  info: <AlertCircle className="h-6 w-6 text-current" />,
  warning: <AlertTriangle className="h-6 w-6 text-current" />,
}

function ToastWithProgress({ toast }: { toast: any }) {
  const { id, title, description, action, variant, ...props } = toast;
  const { dismiss } = useToast();
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (props.open && !isPaused) {
      const DURATION = 3000;
      const INTERVAL = 40;
      const STEPS = DURATION / INTERVAL;
      
      intervalRef.current = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev - 100 / STEPS;
          if (newProgress <= 0) {
            clearInterval(intervalRef.current);
            return 0;
          }
          return newProgress;
        });
      }, INTERVAL);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [props.open, isPaused]);

  useEffect(() => {
    if (progress === 0) {
      dismiss(id);
    }
  }, [progress, dismiss, id]);

  const Icon = variant ? iconMap[variant as keyof typeof iconMap] : null;

  return (
    <Toast
      key={id}
      variant={variant}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      {...props}
    >
      <Progress value={progress} className="absolute top-0 left-0 h-1 w-full bg-white/20 border-0" />
      <div className="flex items-start space-x-4 w-full pt-2">
        {Icon && <div className="flex-shrink-0 pt-0.5">{Icon}</div>}
        <div className="grid flex-1 gap-1">
          {title && <ToastTitle>{title}</ToastTitle>}
          {description && <ToastDescription>{description}</ToastDescription>}
        </div>
      </div>
      {action}
      <ToastClose />
    </Toast>
  );
}

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map((toast) => (
        <ToastWithProgress key={toast.id} toast={toast} />
      ))}
      <ToastViewport />
    </ToastProvider>
  )
}
