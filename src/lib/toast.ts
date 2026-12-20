import { toast, type ToastOptions } from "react-toastify";

const DEFAULT_OPTIONS: ToastOptions = {
  position: "top-right",
  autoClose: 2000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

export const showToast = {
  success: (message: string) => toast.success(message, DEFAULT_OPTIONS),
  error: (message: string) => toast.error(message, DEFAULT_OPTIONS),
  warning: (message: string) => toast.warning(message, DEFAULT_OPTIONS),
  info: (message: string) => toast.info(message, DEFAULT_OPTIONS),
};
