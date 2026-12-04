import React, { useEffect } from "react";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

export default function Toast({ message, type = "success", duration = 4000, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const config = {
    success: {
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-200/80",
      textColor: "text-emerald-700",
      icon: <CheckCircle className="w-5 h-5 text-emerald-600" />,
    },
    error: {
      bgColor: "bg-rose-50",
      borderColor: "border-rose-200/80",
      textColor: "text-rose-600",
      icon: <AlertCircle className="w-5 h-5 text-rose-600" />,
    },
    info: {
      bgColor: "bg-white",
      borderColor: "border-slate-200/90",
      textColor: "text-slate-700",
      icon: <Info className="w-5 h-5 text-emerald-600" />,
    },
  };

  const current = config[type] || config.success;

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border ${current.bgColor} ${current.borderColor} shadow-[0_4px_12px_rgba(15,23,42,0.08)] max-w-sm w-full`}>
      <div className="shrink-0">{current.icon}</div>
      <div className={`flex-1 text-xs font-semibold ${current.textColor} leading-snug`}>
        {message}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="shrink-0 p-1 rounded-lg hover:bg-slate-900/5 text-slate-400 hover:text-slate-700 transition-colors duration-150 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
