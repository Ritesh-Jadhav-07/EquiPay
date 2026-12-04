import React, { useState } from "react";
import { Check, X, Loader2 } from "lucide-react";

export default function PendingRequestCard({ request, onAccept, onReject }) {
  const { _id, sender } = request;
  const { name, email, profilePhoto } = sender || {};

  const [actionLoading, setActionLoading] = useState(null); // 'accept' or 'reject'

  const handleAccept = async () => {
    setActionLoading("accept");
    try {
      await onAccept(_id, sender);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    setActionLoading("reject");
    try {
      await onReject(_id, name);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "R";

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/75 bg-slate-50/60 hover:bg-slate-100/75 hover:border-slate-300/80 px-4 py-3 transition-colors duration-150">
      <div className="flex items-center gap-3.5 min-w-0">
        {profilePhoto ? (
          <img
            src={profilePhoto}
            alt={name}
            className="h-10 w-10 rounded-xl border border-slate-200 object-cover bg-white shrink-0"
          />
        ) : (
          <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/80 flex items-center justify-center font-bold text-xs">
            {initials}
          </div>
        )}

        <div className="min-w-0">
          <h4 className="font-semibold text-sm text-slate-900 capitalize truncate">
            {name}
          </h4>
          <p className="text-xs text-slate-500 truncate mt-0.5">{email}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          disabled={actionLoading !== null}
          onClick={handleAccept}
          className="h-9 w-9 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed border border-emerald-200/80 transition-colors duration-150 flex items-center justify-center cursor-pointer"
          title="Accept Friend Request"
        >
          {actionLoading === "accept" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Check className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          disabled={actionLoading !== null}
          onClick={handleReject}
          className="h-9 w-9 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 disabled:opacity-50 disabled:cursor-not-allowed border border-rose-200/80 transition-colors duration-150 flex items-center justify-center cursor-pointer"
          title="Reject Friend Request"
        >
          {actionLoading === "reject" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <X className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}
