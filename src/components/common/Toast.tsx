import React, { createContext, useContext, useState, useCallback } from "react";
import {
  RiCheckboxCircleLine,
  RiErrorWarningLine,
  RiAlertLine,
  RiInformationLine,
  RiCloseLine,
} from "react-icons/ri";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
}

interface ToastContextValue {
  show: (type: ToastType, message: string, title?: string) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((type: ToastType, message: string, title?: string) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => [...prev, { id, type, message, title }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, [removeToast]);

  const success = useCallback((message: string, title = "Sukses") => show("success", message, title), [show]);
  const error = useCallback((message: string, title = "Terjadi Kesalahan") => show("error", message, title), [show]);
  const warning = useCallback((message: string, title = "Peringatan") => show("warning", message, title), [show]);
  const info = useCallback((message: string, title = "Informasi") => show("info", message, title), [show]);

  return (
    <ToastContext.Provider value={{ show, success, error, warning, info }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full px-3 sm:px-0">
        {toasts.map((toast) => {
          const icon =
            toast.type === "success" ? (
              <RiCheckboxCircleLine size={18} className="text-emerald-600 shrink-0 mt-0.5" />
            ) : toast.type === "error" ? (
              <RiErrorWarningLine size={18} className="text-rose-600 shrink-0 mt-0.5" />
            ) : toast.type === "warning" ? (
              <RiAlertLine size={18} className="text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <RiInformationLine size={18} className="text-blue-600 shrink-0 mt-0.5" />
            );

          return (
            <div
              key={toast.id}
              className="bg-white border border-gray-200 rounded shadow-lg p-3.5 flex items-start justify-between gap-3 pointer-events-auto transition-all"
            >
              <div className="flex items-start gap-2.5">
                {icon}
                <div className="space-y-0.5">
                  {toast.title && (
                    <p className="text-xs font-bold text-gray-900 leading-tight">
                      {toast.title}
                    </p>
                  )}
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    {toast.message}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-gray-400 hover:text-gray-700 p-0.5 rounded cursor-pointer shrink-0"
              >
                <RiCloseLine size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};
