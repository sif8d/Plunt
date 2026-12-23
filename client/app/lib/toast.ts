import { toast } from "~/components/ui/toast"

type ToastType = "success" | "info" | "warning" | "error"

type ToastOptions = {
  title: string
  description?: string
}

function showToast(type: ToastType, { title, description }: ToastOptions) {
  toast.add({
    type,
    title,
    description,
  })
}

export function toastSuccess(options: ToastOptions) {
  showToast("success", options)
}

export function toastInfo(options: ToastOptions) {
  showToast("info", options)
}

export function toastWarning(options: ToastOptions) {
  showToast("warning", options)
}

export function toastError(options: ToastOptions) {
  showToast("error", options)
}
