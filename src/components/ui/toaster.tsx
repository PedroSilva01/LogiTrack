import { Toast, ToastTitle, ToastDescription } from "./toast-new"
import { useToast } from "./use-toast-new"
import type { ToasterToast } from "./use-toast-new"
export function Toaster() {
  const { toasts } = useToast()

  return (
    <>
      {toasts.map(({ id, title, description, action, ...props }: ToasterToast) => (
        <Toast
          key={id}
          {...props}
        >
          <div className="flex items-start gap-3">
            {props.icon && <div className="flex-shrink-0">{props.icon}</div>}
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
            </div>
          </div>
          {action}
        </Toast>
      ))}
    </>
  )
}
