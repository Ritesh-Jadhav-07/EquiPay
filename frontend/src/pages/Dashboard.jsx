import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  PlusCircle,
  Users,
  CreditCard,
  ChevronRight,
  X,
  AlertCircle,
  TrendingDown,
  TrendingUp,
  Wallet,
  DollarSign,
  ArrowRight,
  Clock,
  UserCheck,
  Check,
  Loader2,
  Utensils,
  Plane,
  ShoppingBag,
  Film,
  Zap,
  HeartPulse,
  GraduationCap,
  Plus,
  HelpCircle,
  Search
} from "lucide-react";
import API from "../api/axios";
import Toast from "../components/Toast";
import ConfirmationModal from "../components/ConfirmationModal";

const PRESET_GRADIENTS = [
  { value: "gradient:emerald-teal", classes: "from-emerald-400 via-teal-500 to-emerald-600" },
  { value: "gradient:blue-indigo", classes: "from-blue-400 via-indigo-500 to-blue-600" },
  { value: "gradient:purple-pink", classes: "from-purple-400 via-pink-500 to-rose-500" },
  { value: "gradient:orange-red", classes: "from-orange-400 via-red-500 to-rose-600" }
];

const CATEGORY_MAP = {
  Food: { icon: Utensils, bg: "bg-emerald-50 text-emerald-600 border-emerald-100" },
  Travel: { icon: Plane, bg: "bg-sky-50 text-sky-600 border-sky-100" },
  Shopping: { icon: ShoppingBag, bg: "bg-rose-50 text-rose-600 border-rose-100" },
  Entertainment: { icon: Film, bg: "bg-indigo-50 text-indigo-600 border-indigo-100" },
  Bills: { icon: Zap, bg: "bg-amber-50 text-amber-600 border-amber-100" },
  Healthcare: { icon: HeartPulse, bg: "bg-red-50 text-red-600 border-red-100" },
  Education: { icon: GraduationCap, bg: "bg-violet-50 text-violet-600 border-violet-100" },
  Other: { icon: DollarSign, bg: "bg-slate-50 text-slate-600 border-slate-100" },
};

const formatCurrency = (value) => {
  const n = Number(value);
  if (Number.isNaN(n)) return "₹0.00";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Quick Action Choose Group Modal State
  const [quickAddExpenseOpen, setQuickAddExpenseOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState("");

  // Create Group Modal State
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [createGroupName, setCreateGroupName] = useState("");
  const [createGroupDesc, setCreateGroupDesc] = useState("");
  const [createGroupPhoto, setCreateGroupPhoto] = useState("gradient:emerald-teal");
  const [friends, setFriends] = useState([]);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [selectedFriendIds, setSelectedFriendIds] = useState([]);
  const [friendSearchQuery, setFriendSearchQuery] = useState("");
  const [createGroupError, setCreateGroupError] = useState("");
  const [createLoading, setCreateLoading] = useState(false);

  // Confirmation Modal
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    onCancel: () => {},
    confirmText: "Confirm",
    type: "danger",
    loading: false
  });

  // Toasts notifications
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Load backend summaries
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const userRes = await API.get("/users/current-user");
      setUser(userRes.data.data);

      const res = await API.get("/dashboard");
      const dash = res.data.data || {};

      // Enrich groups and calculate user-wide total expenses
      let totalSpentSum = 0;
      const groupList = dash.groups || [];
      const enrichedGroups = await Promise.all(
        groupList.map(async (g) => {
          try {
            const detailsRes = await API.get(`/groups/${g.groupId}`);
            const details = detailsRes.data.data;

            const expRes = await API.get(`/expenses/group/${g.groupId}`);
            const groupExps = expRes.data.data || [];
            const spent = groupExps.reduce((sum, e) => sum + (e.isDeleted ? 0 : e.totalAmount), 0);
            totalSpentSum += spent;

            let recentActivity = "No recent activity";
            if (groupExps.length > 0) {
              const latest = groupExps.reduce((latest, current) => {
                return new Date(current.createdAt) > new Date(latest.createdAt) ? current : latest;
              }, groupExps[0]);
              recentActivity = `Added "${latest.title}" (₹${latest.totalAmount})`;
            }

            return {
              ...g,
              memberCount: details.members?.length || 0,
              groupPhoto: details.groupPhoto || "",
              recentActivity,
              members: details.members || []
            };
          } catch (err) {
            console.error(`Error enriching group ${g.groupId}`, err);
            return {
              ...g,
              memberCount: 0,
              groupPhoto: "",
              recentActivity: "Error loading statistics",
              members: []
            };
          }
        })
      );

      setDashboardData({
        ...dash,
        groups: enrichedGroups,
        totalExpenses: totalSpentSum
      });
    } catch (err) {
      console.error("Error loading dashboard data", err);
      addToast("Failed to fetch dashboard summaries.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Open Create Group modal and load friends list
  const openCreateGroup = async () => {
    setCreateGroupName("");
    setCreateGroupDesc("");
    setCreateGroupPhoto("gradient:emerald-teal");
    setSelectedFriendIds([]);
    setFriendSearchQuery("");
    setCreateGroupError("");
    setCreateGroupOpen(true);
    setFriendsLoading(true);
    try {
      const res = await API.get("/friends/friends");
      setFriends(res.data.data || []);
    } catch (err) {
      console.error(err);
      addToast("Failed to fetch friends list.", "error");
    } finally {
      setFriendsLoading(false);
    }
  };

  const handleFriendSelectionToggle = (friendId) => {
    setSelectedFriendIds((prev) =>
      prev.includes(friendId) ? prev.filter((id) => id !== friendId) : [...prev, friendId]
    );
  };

  const addableFriends = useMemo(() => {
    if (!friends) return [];
    return friends.filter(
      (f) =>
        f.name.toLowerCase().includes(friendSearchQuery.toLowerCase()) ||
        f.email.toLowerCase().includes(friendSearchQuery.toLowerCase())
    );
  }, [friends, friendSearchQuery]);

  // Submit Create Group
  const handleCreateGroupSubmit = async (e) => {
    e.preventDefault();
    setCreateGroupError("");

    const name = createGroupName.trim();
    if (!name) {
      setCreateGroupError("Please enter a group name.");
      return;
    }

    if (selectedFriendIds.length === 0) {
      setCreateGroupError("Select at least 1 friend to form a group.");
      return;
    }

    setCreateLoading(true);
    try {
      const payload = {
        name,
        description: createGroupDesc.trim(),
        groupPhoto: createGroupPhoto,
        members: selectedFriendIds
      };

      const res = await API.post("/groups", payload);
      const newGroup = res.data.data;
      addToast("Group created successfully!", "success");
      setCreateGroupOpen(false);
      navigate(`/groups/${newGroup._id}`);
    } catch (err) {
      console.error(err);
      setCreateGroupError(err.response?.data?.message || "Failed to create group.");
    } finally {
      setCreateLoading(false);
    }
  };

  // Quick Action Add Expense Modal trigger
  const handleAddExpenseClick = () => {
    if (!dashboardData?.groups || dashboardData.groups.length === 0) {
      addToast("Please create a group first to log expenses.", "info");
      return;
    }
    setSelectedGroupId(dashboardData.groups[0].groupId);
    setQuickAddExpenseOpen(true);
  };

  const handleQuickAddExpenseSubmit = (e) => {
    e.preventDefault();
    if (!selectedGroupId) return;
    setQuickAddExpenseOpen(false);
    navigate(`/groups/${selectedGroupId}?addExpense=true`);
  };

  // Direct confirmation accept pending request
  const handleAcceptSettlement = (settlementId) => {
    setConfirmModal({
      isOpen: true,
      title: "Confirm Receipt",
      message: "Are you sure you received this payment? Click confirm to settle the debt.",
      confirmText: "Confirm Receipt",
      type: "info",
      loading: false,
      onConfirm: async () => {
        setConfirmModal((prev) => ({ ...prev, loading: true }));
        try {
          await API.patch(`/settlements/${settlementId}/accept`);
          addToast("Settlement approved successfully!", "success");
          fetchDashboardData();
        } catch (err) {
          console.error(err);
          addToast(err.response?.data?.message || "Failed to accept settlement.", "error");
        } finally {
          setConfirmModal({ isOpen: false });
        }
      },
      onCancel: () => setConfirmModal((prev) => ({ ...prev, isOpen: false }))
    });
  };

  // Direct confirmation reject pending request
  const handleRejectSettlement = (settlementId) => {
    setConfirmModal({
      isOpen: true,
      title: "Reject Request",
      message: "Are you sure you want to reject this payment record?",
      confirmText: "Reject",
      type: "danger",
      loading: false,
      onConfirm: async () => {
        setConfirmModal((prev) => ({ ...prev, loading: true }));
        try {
          await API.patch(`/settlements/${settlementId}/reject`);
          addToast("Settlement rejected.", "success");
          fetchDashboardData();
        } catch (err) {
          console.error(err);
          addToast(err.response?.data?.message || "Failed to reject settlement.", "error");
        } finally {
          setConfirmModal({ isOpen: false });
        }
      },
      onCancel: () => setConfirmModal((prev) => ({ ...prev, isOpen: false }))
    });
  };

  // Aggregate user suggestions across all groups
  const suggestionsList = useMemo(() => {
    if (!dashboardData?.groups) return [];
    const list = [];
    dashboardData.groups.forEach((groupObj) => {
      groupObj.suggestions?.forEach((s) => {
        list.push({
          ...s,
          groupId: groupObj.groupId,
          groupName: groupObj.groupName,
          members: groupObj.members
        });
      });
    });
    return list;
  }, [dashboardData]);

  // Helper name resolver
  const resolveUserName = (userId, groupMembers) => {
    if (userId.toString() === user?._id?.toString()) {
      return "You";
    }
    const member = groupMembers?.find(
      (m) => (m.user?._id || m.user)?.toString() === userId.toString()
    );
    return member?.user?.name || "Someone";
  };

  // Group Avatar Renderer
  const renderGroupAvatar = (group) => {
    if (group.groupPhoto && !group.groupPhoto.startsWith("gradient:")) {
      return (
        <img
          src={group.groupPhoto}
          alt={group.groupName || group.name}
          className="w-11 h-11 rounded-2xl object-cover border border-slate-200 bg-slate-50 flex-shrink-0"
        />
      );
    }

    let gradientClasses = "from-emerald-500 to-teal-600";
    if (group.groupPhoto && group.groupPhoto.startsWith("gradient:")) {
      const found = PRESET_GRADIENTS.find((p) => p.value === group.groupPhoto);
      if (found) gradientClasses = found.classes;
    }

    const nameToSplit = group.groupName || group.name || "G";
    const initials = nameToSplit
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    return (
      <div
        className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${gradientClasses} flex items-center justify-center font-bold text-xs text-white shadow shadow-slate-250/20 flex-shrink-0`}
      >
        {initials}
      </div>
    );
  };

  // Category Icon Resolver inside Recent Expenses list
  const renderCategoryIcon = (category) => {
    const data = CATEGORY_MAP[category] || CATEGORY_MAP.Other;
    const IconComp = data.icon;
    return (
      <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
        <IconComp className="w-4 h-4" />
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-[#f8fafc]">
        <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-pulse">
          <div className="flex justify-between items-start gap-6 flex-wrap">
            <div className="space-y-2.5">
              <div className="h-6 w-36 rounded-full bg-slate-200" />
              <div className="h-8 w-56 rounded-xl bg-slate-200" />
              <div className="h-4 w-72 rounded-lg bg-slate-200/80" />
            </div>
            <div className="h-10 w-32 rounded-xl bg-slate-200" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 flex items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="h-3 w-20 rounded bg-slate-200" />
                  <div className="h-7 w-28 rounded bg-slate-200" />
                </div>
                <div className="h-10 w-10 rounded-xl bg-slate-200 shrink-0" />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-3">
                <div className="h-3.5 w-28 rounded bg-slate-200" />
                <div className="h-11 rounded-xl bg-slate-100" />
                <div className="h-11 rounded-xl bg-slate-100" />
                <div className="h-11 rounded-xl bg-slate-100" />
              </div>
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-3">
                <div className="h-3.5 w-28 rounded bg-slate-200" />
                <div className="h-14 rounded-xl bg-slate-100" />
                <div className="h-14 rounded-xl bg-slate-100" />
              </div>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-3">
                <div className="h-3.5 w-36 rounded bg-slate-200" />
                <div className="h-16 rounded-xl bg-slate-100" />
              </div>
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-3">
                <div className="h-3.5 w-32 rounded bg-slate-200" />
                <div className="h-16 rounded-xl bg-slate-100" />
                <div className="h-16 rounded-xl bg-slate-100" />
                <div className="h-16 rounded-xl bg-slate-100" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-[#f8fafc] text-slate-900 overflow-x-hidden relative">
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        
        {/* HEADER SUMMARY */}
        <div className="flex justify-between items-start gap-6 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 mb-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Live Workspace Status
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight capitalize">
              Welcome, {user?.name || "User"}
            </h1>
            <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">
              View your outstanding debts, log shared receipts, and approve settlement records.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateGroup}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 transition-colors duration-150 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Group
          </button>
        </div>

        {/* SUMMARY CARDS ROW */}
        {dashboardData && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Total You Owe */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">You Owe</span>
                <span className="text-2xl font-bold tabular-nums text-rose-600 mt-1 block">
                  {formatCurrency(dashboardData.totalPayable)}
                </span>
              </div>
              <div className="h-10 w-10 shrink-0 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <TrendingDown className="w-5 h-5" />
              </div>
            </div>

            {/* 2. Total You Are Owed */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">You Are Owed</span>
                <span className="text-2xl font-bold tabular-nums text-emerald-700 mt-1 block">
                  {formatCurrency(dashboardData.totalReceivable)}
                </span>
              </div>
              <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            {/* 3. Net Balance */}
            {(() => {
              const net = dashboardData.netBalance || 0;
              const isPositive = net > 0.01;
              const isNegative = net < -0.01;
              const style = isPositive
                ? { bg: "bg-emerald-50", text: "text-emerald-700", iconColor: "text-emerald-600", icon: TrendingUp }
                : isNegative
                ? { bg: "bg-rose-50", text: "text-rose-600", iconColor: "text-rose-600", icon: TrendingDown }
                : { bg: "bg-slate-100", text: "text-slate-900", iconColor: "text-slate-500", icon: DollarSign };
              const IconComp = style.icon;

              return (
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Net Balance</span>
                    <span className={`text-2xl font-bold tabular-nums mt-1 block ${style.text}`}>
                      {isPositive && "+"}
                      {formatCurrency(net)}
                    </span>
                  </div>
                  <div className={`h-10 w-10 shrink-0 rounded-xl ${style.bg} ${style.iconColor} flex items-center justify-center`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                </div>
              );
            })()}

            {/* 4. Total Expenses */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Total Expenses</span>
                <span className="text-2xl font-bold tabular-nums text-slate-900 mt-1 block">
                  {formatCurrency(dashboardData.totalExpenses)}
                </span>
              </div>
              <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
            </div>
          </div>
        )}

        {/* MAIN MODULES GRID */}
        {dashboardData && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT COLUMN: Quick Actions, Recent Groups, Settlement Suggestions */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* QUICK ACTIONS CARD */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Quick Actions</h3>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={openCreateGroup}
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/75 bg-slate-50/60 hover:bg-slate-100/75 hover:border-slate-300/80 text-slate-900 text-xs font-semibold transition-colors duration-150 w-full cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <PlusCircle className="w-4 h-4 text-emerald-600" />
                      <span>Create Group</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={handleAddExpenseClick}
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/75 bg-slate-50/60 hover:bg-slate-100/75 hover:border-slate-300/80 text-slate-900 text-xs font-semibold transition-colors duration-150 w-full cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                      <span>Add Expense</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/friends")}
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/75 bg-slate-50/60 hover:bg-slate-100/75 hover:border-slate-300/80 text-slate-900 text-xs font-semibold transition-colors duration-150 w-full cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <UserCheck className="w-4 h-4 text-emerald-600" />
                      <span>View Friends</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>

              {/* RECENT GROUPS */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3.5">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Your Groups</h3>
                  <button
                    type="button"
                    onClick={() => navigate("/groups")}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors duration-150 cursor-pointer"
                  >
                    All Groups
                  </button>
                </div>

                {dashboardData.groups?.length === 0 ? (
                  <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
                    No active groups yet.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {dashboardData.groups.map((g) => (
                      <div
                        key={g.groupId}
                        onClick={() => navigate(`/groups/${g.groupId}`)}
                        className="rounded-xl border border-slate-200/75 bg-slate-50/60 hover:bg-slate-100/75 hover:border-slate-300/80 px-4 py-3 transition-colors duration-150 cursor-pointer flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {renderGroupAvatar(g)}
                          <div className="min-w-0">
                            <span className="text-sm font-semibold text-slate-900 capitalize truncate block">
                              {g.groupName}
                            </span>
                            <span className="text-xs text-slate-500 block mt-0.5">
                              {g.memberCount} members
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SUGGESTED SETTLEMENTS */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Suggested Settlements</h3>
                {suggestionsList.length === 0 ? (
                  <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
                    No suggestions. All groups balanced!
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {suggestionsList.map((s, idx) => {
                      const fromName = resolveUserName(s.from, s.members);
                      const toName = resolveUserName(s.to, s.members);
                      
                      return (
                        <div
                          key={idx}
                          onClick={() => navigate(`/groups/${s.groupId}`)}
                          className="rounded-xl border border-slate-200/75 bg-slate-50/60 hover:bg-slate-100/75 hover:border-slate-300/80 px-4 py-3 transition-colors duration-150 flex flex-col gap-1 cursor-pointer"
                        >
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-slate-900 capitalize">
                              {fromName} &rarr; <span className="text-emerald-700">{toName}</span>
                            </span>
                            <span className="tabular-nums text-slate-900 font-bold">₹{s.amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                          <span className="text-[11px] text-slate-500 capitalize">
                            Group: {s.groupName}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

            {/* RIGHT COLUMN: Pending Settlements, Recent Expenses */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* PENDING SETTLEMENTS */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Approvals</h3>
                {dashboardData.pendingSettlements?.length === 0 ? (
                  <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
                    No pending settlements require your confirmation.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {dashboardData.pendingSettlements.map((s) => {
                      const fromObj = s.from || {};
                      const groupObj = s.group || {};

                      return (
                        <div
                          key={s._id}
                          className="rounded-xl border border-amber-200/80 bg-amber-50/40 px-4 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex text-[11px] font-semibold bg-amber-50 border border-amber-200/80 text-amber-700 px-2 py-0.5 rounded-md">
                                Awaiting Confirmation
                              </span>
                              {s.note && (
                                <span className="text-xs text-slate-500 italic truncate">
                                  &ldquo;{s.note}&rdquo;
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-slate-900 leading-snug capitalize">
                              {fromObj.name} logs paid you &bull; <span className="tabular-nums font-bold">₹{Number(s.amount || 0).toLocaleString("en-IN")}</span>
                            </p>
                            <p className="text-xs text-slate-500 capitalize">
                              Group: {groupObj.name}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleAcceptSettlement(s._id)}
                              className="inline-flex items-center justify-center h-9 px-3.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 transition-colors duration-150 cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectSettlement(s._id)}
                              className="inline-flex items-center justify-center h-9 px-3.5 rounded-xl bg-rose-50 text-xs font-semibold text-rose-600 border border-rose-200/80 hover:bg-rose-100 transition-colors duration-150 cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* RECENT EXPENSES */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Recent Expenses</h3>
                {dashboardData.recentExpenses?.length === 0 ? (
                  <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
                    No expenses logged in your groups yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {dashboardData.recentExpenses.map((exp) => {
                      const formattedDate = new Date(exp.expenseDate || exp.createdAt).toLocaleDateString(
                        "en-IN",
                        { month: "short", day: "numeric", year: "numeric" }
                      );
                      const paidByLabel = exp.createdBy?.name || "Someone";
                      const groupLabel = exp.group?.name || "unknown";

                      return (
                        <div
                          key={exp._id}
                          onClick={() => navigate(`/groups/${exp.group?._id || exp.group}`)}
                          className="rounded-xl border border-slate-200/75 bg-slate-50/60 hover:bg-slate-100/75 hover:border-slate-300/80 px-4 py-3 transition-colors duration-150 flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            {renderCategoryIcon(exp.category)}
                            <div className="min-w-0">
                              <h4 className="font-semibold text-sm text-slate-900 capitalize truncate">
                                {exp.title}
                              </h4>
                              <p className="text-xs text-slate-500 mt-0.5 truncate">
                                <span className="capitalize">{groupLabel}</span> &bull; {formattedDate} &bull; Paid by: <span className="capitalize">{paidByLabel}</span>
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-semibold text-slate-900 tabular-nums text-sm">
                              ₹{Number(exp.totalAmount || 0).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}
      </main>

      {/* QUICK ADD EXPENSE GROUP CHOOSE DIALOG */}
      {quickAddExpenseOpen && dashboardData?.groups && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-center items-center px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200/90 bg-white shadow-xl p-6 my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Select a Group</h2>
                <p className="text-slate-500 text-xs mt-0.5">Where do you want to add the expense?</p>
              </div>
              <button
                type="button"
                onClick={() => setQuickAddExpenseOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors duration-150 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleQuickAddExpenseSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Select Active Group
                </label>
                <select
                  value={selectedGroupId}
                  onChange={(e) => setSelectedGroupId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                >
                  {dashboardData.groups.map((g) => (
                    <option key={g.groupId} value={g.groupId}>
                      {g.groupName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setQuickAddExpenseOpen(false)}
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white text-sm font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-colors duration-150 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 transition-colors duration-150 cursor-pointer"
                >
                  Go to Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE GROUP MODAL */}
      {createGroupOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-center items-center px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200/90 bg-white shadow-xl p-6 md:p-7 my-auto flex flex-col max-h-[90vh]">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4 shrink-0">
              <div>
                <h2 className="text-base font-bold text-slate-900">Create a Group</h2>
                <p className="text-slate-500 text-xs mt-0.5">Select friends to start dividing bills.</p>
              </div>
              <button
                type="button"
                onClick={() => setCreateGroupOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors duration-150 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createGroupError && (
              <div className="rounded-xl border border-rose-200/80 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600 flex items-center gap-2 shrink-0 mb-4">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{createGroupError}</span>
              </div>
            )}

            <form onSubmit={handleCreateGroupSubmit} className="flex-1 overflow-y-auto pr-1 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Group Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Trip to Manali, Shared flat bills"
                  value={createGroupName}
                  onChange={(e) => setCreateGroupName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Monthly rent, groceries, weekend expenses"
                  value={createGroupDesc}
                  onChange={(e) => setCreateGroupDesc(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                />
              </div>

              {/* Gradient style picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">
                  Theme Palette
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {PRESET_GRADIENTS.map((p) => {
                    const isSelected = createGroupPhoto === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setCreateGroupPhoto(p.value)}
                        className={`h-10 rounded-xl bg-gradient-to-br ${p.classes} flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                          isSelected ? "ring-2 ring-emerald-600 ring-offset-2" : "opacity-80 hover:opacity-100"
                        }`}
                      >
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Friends checklist selection */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-semibold text-slate-600">
                    Add Friends Checklist <span className="text-rose-600">*</span>
                  </label>
                  {selectedFriendIds.length > 0 && (
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                      {selectedFriendIds.length} Friends Selected
                    </span>
                  )}
                </div>

                <div className="relative mb-3 flex items-center">
                  <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search friends..."
                    value={friendSearchQuery}
                    onChange={(e) => setFriendSearchQuery(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                  />
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto p-1.5 border border-slate-200/75 bg-slate-50/75 rounded-xl">
                  {friendsLoading ? (
                    <div className="text-center py-6 text-xs text-slate-500 font-medium flex items-center justify-center gap-1.5">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                      Loading friends...
                    </div>
                  ) : addableFriends.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-500">
                      No friends found. Add friends first!
                    </div>
                  ) : (
                    addableFriends.map((f) => {
                      const isSelected = selectedFriendIds.includes(f._id);
                      return (
                        <div
                          key={f._id}
                          onClick={() => handleFriendSelectionToggle(f._id)}
                          className={`px-3 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors duration-150 cursor-pointer ${
                            isSelected
                              ? "bg-emerald-50 border-emerald-200/80 text-emerald-800"
                              : "bg-white border-slate-200/75 hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {f.profilePhoto ? (
                              <img
                                src={f.profilePhoto}
                                alt={f.name}
                                className="w-8 h-8 rounded-lg object-cover bg-white"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
                                {f.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-semibold capitalize truncate">{f.name}</p>
                              <p className="text-[11px] text-slate-500 truncate">{f.email}</p>
                            </div>
                          </div>
                          
                          <div
                            className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center transition-colors duration-150 ${
                              isSelected
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "bg-white border-slate-300"
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 shrink-0">
                <button
                  type="button"
                  disabled={createLoading}
                  onClick={() => setCreateGroupOpen(false)}
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white text-sm font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50 transition-colors duration-150 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading || selectedFriendIds.length === 0}
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 transition-colors duration-150 cursor-pointer"
                >
                  {createLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION DIALOG */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
        loading={confirmModal.loading}
        onConfirm={confirmModal.onConfirm}
        onCancel={confirmModal.onCancel}
        confirmText={confirmModal.confirmText}
      />

      {/* FLOATING TOASTS */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3.5 max-w-sm w-full">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </div>
  );
}