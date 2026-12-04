import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  const fetchUser = async () => {
    try {
      const res = await API.get("/users/current-user");
      setUser(res.data.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    API.post("/users/logout").catch(() => {});
    navigate("/login");
  };

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <div className="bg-[#f8fafc] text-slate-900 overflow-x-hidden relative">
      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-16 md:pt-20 md:pb-24 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Text */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {user && (
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700 capitalize">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Welcome back, {user.name.split(" ")[0]}
              </div>
            )}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Split Expenses.<br />
              <span className="text-emerald-600">
                Stay Friends.
              </span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed">
              The clean, frictionless way to split group bills, track shared expenses, and settle balances without awkward math conversations.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(user ? "/dashboard?createGroup=1" : "/login")}
                className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 transition-colors duration-150 cursor-pointer"
              >
                {user ? "Create a Group" : "Start Splitting Free"}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></svg>
              </button>
              <button
                type="button"
                onClick={() => navigate(user ? "/dashboard" : "/login")}
                className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-white text-sm font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50 transition-colors duration-150 cursor-pointer"
              >
                {user ? "Go to Dashboard" : "Live Demo"}
              </button>
            </div>
          </div>

          {/* Right Visual Graphic */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="w-full max-w-[390px] rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <div className="flex justify-between items-center mb-5">
                <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Recent Activity</span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-semibold">Settled</span>
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-slate-200/75 bg-slate-50/60 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">☕</div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Starbucks Coffee</p>
                      <p className="text-xs text-slate-500 mt-0.5">Paid by you</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-slate-900">-₹1,950</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200/75 bg-slate-50/60 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">🍕</div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Friday Pizza Night</p>
                      <p className="text-xs text-slate-500 mt-0.5">Paid by Alex</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-emerald-700">+₹1,440</span>
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="text-slate-500 font-semibold uppercase tracking-wider">Total Net Standing</span>
                <span className="tabular-nums text-emerald-700 font-bold text-sm">+₹510</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="mx-auto max-w-6xl px-4 sm:px-6 py-14 border-t border-slate-200/80">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-600">Engineered for Fairness</h2>
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">Everything you need to stay square</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-slate-300 transition-colors duration-150">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5"><path d="M12 5v14M5 12h14"/></svg>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Add Expenses Instantly</h3>
            <p className="text-xs text-slate-600 leading-relaxed">Log costs on the go, categorize items, and divide percentages evenly or with custom weights.</p>
          </div>
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-slate-300 transition-colors duration-150">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Manage Friends Seamlessly</h3>
            <p className="text-xs text-slate-600 leading-relaxed">Organize shared circles, see precise individual net IOUs, and resolve accounts with click operations.</p>
          </div>
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-slate-300 transition-colors duration-150">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Optimize Cash Flows</h3>
            <p className="text-xs text-slate-600 leading-relaxed">Minimize debt transactions securely using smart algorithmic paths that find simple repayment layouts.</p>
          </div>
        </div>
      </section>

      {/* DASHBOARD PREVIEW */}
      <section id="preview" className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between min-h-[180px]">
          <div className="flex flex-wrap gap-4 items-center justify-between border-b border-slate-100 pb-5">
            <div>
              <h3 className="text-lg font-bold text-slate-900 leading-tight">Quick Operations</h3>
              <p className="text-xs text-slate-500 mt-1">Launch workflows right out of your control center panel</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/dashboard?createGroup=1")}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 transition-colors duration-150 cursor-pointer"
              >
                + Create Group
              </button>
              <button
                type="button"
                onClick={() => navigate("/friends")}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white text-sm font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-colors duration-150 cursor-pointer"
              >
                Manage Friends
              </button>
            </div>
          </div>
          <div className="pt-5 text-center text-slate-500 text-xs font-medium">
            Standard httpOnly secure environment protections active.
          </div>
        </div>
      </section>

      {/* HOW IT WORKS TIMELINE */}
      <section id="how-it-works" className="mx-auto max-w-4xl px-4 sm:px-6 py-14">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 leading-tight">Settle up in 3 easy steps</h2>
        </div>
        <div className="space-y-10 relative before:absolute before:inset-0 before:left-4 sm:before:left-1/2 before:w-[1px] before:bg-slate-200 before:h-full">
          <div className="relative flex flex-col sm:flex-row items-start sm:justify-between">
            <div className="absolute left-4 sm:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-emerald-600 flex items-center justify-center text-xs font-bold text-emerald-700 z-10">1</div>
            <div className="sm:w-[45%] pl-12 sm:pl-0 sm:text-right pt-1">
              <h4 className="text-sm font-bold text-slate-900">Create your event pool</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">Group dynamic activities like trips, rent tracking, dinners or daily household balances together.</p>
            </div>
            <div className="hidden sm:block sm:w-[45%]" />
          </div>
          <div className="relative flex flex-col sm:flex-row items-start sm:justify-between">
            <div className="absolute left-4 sm:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-emerald-600 flex items-center justify-center text-xs font-bold text-emerald-700 z-10">2</div>
            <div className="hidden sm:block sm:w-[45%]" />
            <div className="sm:w-[45%] pl-12 sm:pl-0 pt-1">
              <h4 className="text-sm font-bold text-slate-900">Add itemized receipts</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">Input who covered the baseline charge and select exactly which group members share the stake.</p>
            </div>
          </div>
          <div className="relative flex flex-col sm:flex-row items-start sm:justify-between">
            <div className="absolute left-4 sm:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-emerald-600 flex items-center justify-center text-xs font-bold text-emerald-700 z-10">3</div>
            <div className="sm:w-[45%] pl-12 sm:pl-0 sm:text-right pt-1">
              <h4 className="text-sm font-bold text-slate-900">Settle debts clean</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">See broken down algorithmic configurations optimized to send paybacks using clear routing vectors.</p>
            </div>
            <div className="hidden sm:block sm:w-[45%]" />
          </div>
        </div>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-10 text-center relative z-10">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-8 sm:p-10 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3 text-slate-900 leading-tight">Ready to fix your group balances?</h2>
          <p className="text-slate-600 max-w-md mx-auto text-sm mb-6 leading-relaxed">Join thousands keeping transactions simple without generating spreadsheet nightmares.</p>
          <button
            type="button"
            onClick={() => navigate(user ? "/dashboard" : "/login")}
            className="inline-flex items-center justify-center gap-2 h-10 px-6 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 transition-colors duration-150 cursor-pointer"
          >
            {user ? "Go to Dashboard" : "Get Started Now"}
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-8 border-t border-slate-200/80 text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
        <p>&copy; {new Date().getFullYear()} EquiPay Inc. All systems functional.</p>
        <div className="flex gap-6 font-semibold uppercase tracking-wider text-[11px]">
          <a href="#features" className="hover:text-slate-900 transition-colors duration-150">Features</a>
          <a href="#how-it-works" className="hover:text-slate-900 transition-colors duration-150">Privacy Policy</a>
          <a href="#preview" className="hover:text-slate-900 transition-colors duration-150">Terms of Use</a>
        </div>
      </footer>
    </div>
  );
}