import { ReactNode, useCallback, useEffect, useState } from "react";
import { ToastContext } from "./toastContext";

interface ToastProps {
  message: string;
  open: boolean;
  onClose: () => void;
}

const Toast = ({ message, open, onClose }: ToastProps) => {
  useEffect(() => {
    if (!open) return;
    const timeout = window.setTimeout(onClose, 6000);
    return () => window.clearTimeout(timeout);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex max-w-[calc(100vw-2rem)] items-center gap-4 rounded-lg border border-[#D9D9D9] bg-white p-4 shadow-lg"
      role="status"
      aria-live="polite"
    >
      <p>{message}</p>
      <button
        type="button"
        className="rounded px-2 py-1 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-custom-primary-1"
        onClick={onClose}
      >
        Dismiss
      </button>
    </div>
  );
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(
    null
  );

  const showToast = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  const handleClose = useCallback(() => {
    setToast(null);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <Toast
        key={toast?.id}
        open={Boolean(toast)}
        message={toast?.message ?? ""}
        onClose={handleClose}
      />
    </ToastContext.Provider>
  );
};

export default Toast;
