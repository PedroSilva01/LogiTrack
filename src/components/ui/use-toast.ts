// Import toast first to use in the module scope
import { toast as _toast } from './use-toast-new'

// Re-export all components from the new toast implementation
export { Toast, ToastAction, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from './toast-new'
export { useToast, toast } from './use-toast-new'
export type { ToasterToast } from './use-toast-new'

declare global {
  interface Window {
    toast: typeof _toast
  }
}

// Add to window for direct usage
if (typeof window !== 'undefined') {
  window.toast = _toast
}