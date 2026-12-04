import React from "react";
import { UserMinus } from "lucide-react";

export default function FriendCard({ friend, onUnfriend }) {
  const initials = friend.name
    ? friend.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "F";

  return (
    <div className="rounded-xl border border-slate-200/75 bg-slate-50/60 hover:bg-slate-100/75 hover:border-slate-300/80 px-4 py-3 transition-colors duration-150 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 min-w-0">
        {friend.profilePhoto ? (
          <img
            src={friend.profilePhoto}
            alt={friend.name}
            className="h-10 w-10 rounded-xl border border-slate-200 object-cover bg-white shrink-0"
          />
        ) : (
          <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/80 flex items-center justify-center font-bold text-xs">
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <h4 className="font-semibold text-sm text-slate-900 capitalize truncate">
            {friend.name}
          </h4>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            {friend.email}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onUnfriend(friend)}
        className="shrink-0 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-rose-50 text-xs font-semibold text-rose-600 border border-rose-200/80 hover:bg-rose-100 disabled:opacity-50 transition-colors duration-150 cursor-pointer"
      >
        <UserMinus className="w-3.5 h-3.5" />
        Unfriend
      </button>
    </div>
  );
}