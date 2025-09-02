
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

const iconMap = {
  success: <CheckCircle className="h-6 w-6 text-green-500" />,
  destructive: <XCircle className="h-6 w-6 text-destructive" />,
  info: <AlertCircle className="h-6 w-6 text-blue-500" />,
  warning: <AlertTriangle className="h-6 w-6 text-yellow-500" />,
}

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, variant, ...props }) {
        const Icon = variant ? iconMap[variant as keyof typeof iconMap] : null
        return (
          <Toast key={id} variant={variant} {...props}>
             <div className="flex items-start space-x-4">
              {Icon && <div className="flex-shrink-0 pt-0.5">{Icon}</div>}
              <div className="grid flex-1 gap-1">
                {title && <ToastTitle>{title}</ToastTitle>}
                {description && (
                  <ToastDescription>{description}</ToastDescription>
                )}
              </div>
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
