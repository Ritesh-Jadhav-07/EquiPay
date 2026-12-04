import React from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger", // 'danger' | 'warning' | 'info'
  loading = false,
}) {
  if (!isOpen) return null;

  const typeConfig = {
    danger: {
      btnClass: "bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white",
      iconWrap: "bg-rose-50 border-rose-200/80 text-rose-600",
      icon: <AlertTriangle className="w-5 h-5" />,
    },
    warning: {
      btnClass: "bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white",
      iconWrap: "bg-amber-50 border-amber-200/80 text-amber-700",
      icon: <AlertTriangle className="w-5 h-5" />,
    },
    info: {
      btnClass: "bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white",
      iconWrap: "bg-emerald-50 border-emerald-200/80 text-emerald-600",
      icon: null,
    },
  };

  const current = typeConfig[type] || typeConfig.danger;

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/50 flex justify-center items-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/90 bg-white shadow-xl p-6">
        <div className="flex items-start gap-4">
          {current.icon && (
            <div className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${current.iconWrap}`}>
              {current.icon}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white text-sm font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50 transition-colors duration-150 cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors duration-150 cursor-pointer ${current.btnClass}`}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
