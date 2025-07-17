"use client"

import { Toast, ToastTitle, ToastDescription } from "./toast-new"
import { useToast } from "./use-toast-new"
import type { ToasterToast } from "./use-toast-new"
export function Toaster() {
  const { toasts } = useToast()

  return (
    <>
      {toasts.map(({ id, title, description, action, icon, ...props }: ToasterToast) => {
        return (
          <Toast key={id} {...props} icon={icon}>
            {title && <ToastTitle>{title}</ToastTitle>}
            {description && (
              <ToastDescription>{description}</ToastDescription>
            )}
            {action}
          </Toast>
        )
      })}
    </>
  )
}
