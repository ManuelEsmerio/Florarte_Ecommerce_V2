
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
import { useEffect, useState } from "react"

const iconMap = {
  success: <CheckCircle className="h-6 w-6 text-current" />,
  destructive: <XCircle className="h-6 w-6 text-current" />,
  info: <AlertCircle className="h-6 w-6 text-current" />,
  warning: <AlertTriangle className="h-6 w-6 text-current" />,
}

// Create a new component for a single toast to manage its own state
function ToastWithProgress({ toast }: { toast: any }) {
  const { id, title, description, action, variant, ...props } = toast;
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (props.open) {
      setProgress(100); // Reset on open
      const interval = setInterval(() => {
        setProgress(prev => Math.max(prev - (100 / (4000 / 100)), 0));
      }, 40);
      return () => clearInterval(interval);
    }
  }, [props.open]);

  const Icon = variant ? iconMap[variant as keyof typeof iconMap] : null;

  return (
    <Toast key={id} variant={variant} {...props}>
      <div className="flex items-start space-x-4 w-full">
        {Icon && <div className="flex-shrink-0 pt-0.5">{Icon}</div>}
        <div className="grid flex-1 gap-1">
          {title && <ToastTitle>{title}</ToastTitle>}
          {description && <ToastDescription>{description}</ToastDescription>}
          <Progress value={progress} className="w-full h-1 mt-2 bg-white/20" />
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
