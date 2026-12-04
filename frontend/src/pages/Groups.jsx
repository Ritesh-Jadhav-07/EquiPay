import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, Search, Users, DollarSign, Calendar, Info, X, Check, Loader2, Image } from "lucide-react";
import API from "../api/axios";
import EmptyState from "../components/EmptyState";
import LoadingSkeleton from "../components/LoadingSkeleton";
import Toast from "../components/Toast";

const PRESET_GRADIENTS = [
  { name: "Emerald Sunset", value: "gradient:from-emerald-400 to-teal-600", classes: "from-emerald-400 to-teal-600" },
  { name: "Sunset Coral", value: "gradient:from-orange-400 to-rose-500", classes: "from-orange-400 to-rose-500" },
  { name: "Ocean Breeze", value: "gradient:from-cyan-400 to-blue-600", classes: "from-cyan-400 to-blue-600" },
  { name: "Indigo Velvet", value: "gradient:from-purple-400 to-indigo-600", classes: "from-purple-400 to-indigo-600" },
  { name: "Fiery Flame", value: "gradient:from-red-500 to-amber-500", classes: "from-red-500 to-amber-500" },
];

export default function Groups() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Group statistics (Expenses & Recent Activity)
  const [groupStats, setGroupStats] = useState({});

  // Create Group Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    groupPhoto: PRESET_GRADIENTS[0].value, // Default to first gradient
  });
  const [photoType, setPhotoType] = useState("gradient"); // 'gradient' | 'url'
  const [customPhotoUrl, setCustomPhotoUrl] = useState("");
  const [friends, setFriends] = useState([]);
  const [selectedFriendIds, setSelectedFriendIds] = useState([]);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [friendSearchQuery, setFriendSearchQuery] = useState("");

  // Notification Toasts
  const [toasts, setToasts] = useState([]);

  // Toast Helpers
  const addToast = (message, type = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch groups and their corresponding stats
  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await API.get("/groups");
      const fetchedGroups = res.data.data || [];
      setGroups(fetchedGroups);

      // Load expenses/activity in parallel for each group
      const statsMap = {};
      await Promise.all(
        fetchedGroups.map(async (group) => {
          try {
            const expRes = await API.get(`/expenses/group/${group._id}`);
            const expenses = expRes.data.data || [];
            const total = expenses.reduce((sum, exp) => sum + (exp.totalAmount || 0), 0);
            
            let recentActivity = "No recent expenses";
            if (expenses.length > 0) {
              const latest = expenses[0];
              const paidByLabel = latest.paidBy?.[0]?.user?.name || "Someone";
              const formattedDate = new Date(latest.expenseDate || latest.createdAt).toLocaleDateString("en-IN", {
                month: "short",
                day: "numeric",
              });
              recentActivity = `"${latest.title}" - ₹${latest.totalAmount} on ${formattedDate}`;
            }

            statsMap[group._id] = {
              totalExpenses: total,
              recentActivity,
            };
          } catch (err) {
            console.error(`Error loading expenses for group ${group._id}`, err);
            statsMap[group._id] = {
              totalExpenses: 0,
              recentActivity: "No activity details",
            };
          }
        })
      );
      setGroupStats(statsMap);
    } catch (err) {
      console.error("Failed to fetch groups", err);
      addToast("Failed to fetch your groups list.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Fetch friends for the Create Group modal member selection
  const fetchFriends = async () => {
    setFriendsLoading(true);
    try {
      const res = await API.get("/friends/friends");
      setFriends(res.data.data || []);
    } catch (err) {
      console.error(err);
      addToast("Failed to fetch friends for selection.", "error");
    } finally {
      setFriendsLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const openCreateModal = () => {
    setFormData({
      name: "",
      description: "",
      groupPhoto: PRESET_GRADIENTS[0].value,
    });
    setPhotoType("gradient");
    setCustomPhotoUrl("");
    setSelectedFriendIds([]);
    setCreateModalOpen(true);
    fetchFriends();
  };

  const handleFriendToggle = (friendId) => {
    setSelectedFriendIds((prev) =>
      prev.includes(friendId) ? prev.filter((id) => id !== friendId) : [...prev, friendId]
    );
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      addToast("Group Name is required.", "error");
      return;
    }
    if (selectedFriendIds.length === 0) {
      addToast("Please select at least 1 member to split expenses with.", "error");
      return;
    }

    setCreateLoading(true);
    try {
      const finalPhoto = photoType === "url" ? customPhotoUrl.trim() : formData.groupPhoto;
      
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        groupPhoto: finalPhoto,
        members: selectedFriendIds,
      };

      const res = await API.post("/groups", payload);
      const newGroup = res.data.data;
      addToast("Group created successfully!", "success");
      setCreateModalOpen(false);
      
      // Auto-navigate to Group Details
      navigate(`/groups/${newGroup._id}`);
    } catch (err) {
      const errMsg = err.response?.data?.message || "Failed to create group.";
      addToast(errMsg, "error");
    } finally {
      setCreateLoading(false);
    }
  };

  // Filtering groups based on search query
  const filteredGroups = useMemo(() => {
    return groups.filter(
      (g) =>
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [groups, searchQuery]);

  // Filtering friends inside Create Group modal search
  const filteredFriends = useMemo(() => {
    return friends.filter(
      (f) =>
        f.name.toLowerCase().includes(friendSearchQuery.toLowerCase()) ||
        f.email.toLowerCase().includes(friendSearchQuery.toLowerCase())
    );
  }, [friends, friendSearchQuery]);

  const renderGroupAvatar = (group) => {
    if (group.groupPhoto && !group.groupPhoto.startsWith("gradient:")) {
      return (
        <img
          src={group.groupPhoto}
          alt={group.name}
          className="w-12 h-12 rounded-2xl object-cover border border-slate-200 bg-slate-50 flex-shrink-0"
        />
      );
    }

    let gradientClasses = "from-emerald-500 to-teal-600";
    if (group.groupPhoto && group.groupPhoto.startsWith("gradient:")) {
      const found = PRESET_GRADIENTS.find((p) => p.value === group.groupPhoto);
      if (found) gradientClasses = found.classes;
    }

    const initials = group.name
      ? group.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2)
      : "G";

    return (
      <div
        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradientClasses} flex items-center justify-center font-bold text-sm text-white shadow shadow-slate-250/20 flex-shrink-0`}
      >
        {initials}
      </div>
    );
  };

  return (
    <div className="bg-[#f8fafc] text-slate-900">
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        {/* HEADER BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">Groups</h1>
            <p className="text-slate-600 text-sm mt-1 leading-relaxed">Manage, view details, and track shared balances for all your groups.</p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 transition-colors duration-150 cursor-pointer shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            Create Group
          </button>
        </div>

        {/* SEARCH & FILTERS */}
        <div className="w-full max-w-md mb-6">
          <div className="relative group flex items-center">
            <div className="absolute left-3.5 text-slate-400 pointer-events-none group-focus-within:text-emerald-600 transition-colors duration-150">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search groups by name or description..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors duration-150 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* LIST RENDERING */}
        {loading ? (
          <LoadingSkeleton variant="card" count={4} />
        ) : filteredGroups.length === 0 ? (
          <EmptyState
            icon={Users}
            title={searchQuery ? "No matching groups found." : "No groups found."}
            description={
              searchQuery
                ? "Try checking your spelling or search for another term."
                : "Create a group to start tracking bills and splitting expenses with your friends."
            }
            actionLabel={searchQuery ? null : "Create First Group"}
            onAction={searchQuery ? null : openCreateModal}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGroups.map((group) => {
              const stats = groupStats[group._id] || { totalExpenses: 0, recentActivity: "Loading stats..." };
              return (
                <div
                  key={group._id}
                  onClick={() => navigate(`/groups/${group._id}`)}
                  className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-slate-300 transition-colors duration-150 cursor-pointer flex flex-col justify-between group"
                >
                  <div className="flex items-start gap-4">
                    {renderGroupAvatar(group)}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base text-slate-900 group-hover:text-emerald-700 transition-colors duration-150 capitalize truncate">
                        {group.name}
                      </h3>
                      {group.description && (
                        <p className="text-slate-500 text-xs mt-1 leading-relaxed line-clamp-1">
                          {group.description}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <span className="inline-flex items-center gap-1 text-xs font-medium bg-slate-50 border border-slate-200/75 text-slate-600 px-2.5 py-0.5 rounded-lg">
                          <Users className="w-3 h-3 text-slate-400" />
                          {group.members?.length || 0} members
                        </span>
                        
                        <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums bg-emerald-50 border border-emerald-200/80 text-emerald-700 px-2.5 py-0.5 rounded-lg">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                          Total: ₹{Number(stats.totalExpenses || 0).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        <span className="text-slate-400">Recent: </span>
                        {stats.recentActivity}
                      </span>
                    </div>
                    <div className="p-1 rounded-lg text-slate-400 group-hover:text-emerald-600 transition-colors duration-150">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4"><polyline points="9 18 15 12 9 6" /></svg>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* CREATE GROUP MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-center items-center px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200/90 bg-white shadow-xl p-6 md:p-7 my-auto flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4 shrink-0">
              <h2 className="text-base font-bold text-slate-900">Create New Group</h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors duration-150 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="flex-1 overflow-y-auto pr-1 space-y-4">
              {/* GROUP NAME */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Group Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Roommates 402, Roadtrip 2026"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Description
                </label>
                <textarea
                  placeholder="What is this group for?"
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150 resize-none"
                />
              </div>

              {/* GROUP PHOTO */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">
                  Group Avatar Design
                </label>
                
                {/* PHOTO TYPE TOGGLE */}
                <div className="flex gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setPhotoType("gradient")}
                    className={`flex-1 h-9 text-xs font-semibold rounded-xl border transition-colors duration-150 cursor-pointer ${
                      photoType === "gradient"
                        ? "bg-emerald-50 border-emerald-200/80 text-emerald-700"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Preset Gradients
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoType("url")}
                    className={`flex-1 h-9 text-xs font-semibold rounded-xl border transition-colors duration-150 cursor-pointer ${
                      photoType === "url"
                        ? "bg-emerald-50 border-emerald-200/80 text-emerald-700"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Photo URL
                  </button>
                </div>

                {photoType === "gradient" ? (
                  <div className="flex flex-wrap gap-2.5">
                    {PRESET_GRADIENTS.map((p) => {
                      const isSelected = formData.groupPhoto === p.value;
                      return (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => setFormData({ ...formData, groupPhoto: p.value })}
                          className={`w-9 h-9 rounded-xl bg-gradient-to-br ${p.classes} border-2 transition-colors duration-150 relative flex items-center justify-center cursor-pointer ${
                            isSelected ? "border-emerald-700" : "border-transparent opacity-85 hover:opacity-100"
                          }`}
                          title={p.name}
                        >
                          {isSelected && <Check className="w-4 h-4 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-400 shrink-0 overflow-hidden">
                      {customPhotoUrl.trim() ? (
                        <img
                          src={customPhotoUrl.trim()}
                          alt="preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      ) : (
                        <Image className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                    <input
                      type="url"
                      placeholder="https://example.com/avatar.jpg"
                      value={customPhotoUrl}
                      onChange={(e) => setCustomPhotoUrl(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                    />
                  </div>
                )}
              </div>

              {/* MEMBERS LIST CHECKBOXES */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex justify-between items-center mb-2.5">
                  <label className="block text-xs font-semibold text-slate-600">
                    Select Members <span className="text-rose-600">*</span>
                  </label>
                  {selectedFriendIds.length > 0 && (
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                      {selectedFriendIds.length} Selected
                    </span>
                  )}
                </div>

                {/* Local search inside friends selection */}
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

                <div className="space-y-1.5 max-h-40 overflow-y-auto p-1.5 border border-slate-200/75 bg-slate-50/75 rounded-xl">
                  {friendsLoading ? (
                    <div className="text-center py-6 text-xs text-slate-500 font-medium flex items-center justify-center gap-1.5">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                      Loading friends...
                    </div>
                  ) : filteredFriends.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-500">
                      No friends found. Check your friends page!
                    </div>
                  ) : (
                    filteredFriends.map((f) => {
                      const isSelected = selectedFriendIds.includes(f._id);
                      return (
                        <div
                          key={f._id}
                          onClick={() => handleFriendToggle(f._id)}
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

              {/* ACTION FOOTER */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 shrink-0 mt-3">
                <button
                  type="button"
                  disabled={createLoading}
                  onClick={() => setCreateModalOpen(false)}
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
