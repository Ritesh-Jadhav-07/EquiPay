import React, { useEffect, useMemo, useState } from "react";
import API from "../api/axios";
import { User, Mail, Camera, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function Profile() {
  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const [photoFile, setPhotoFile] = useState(null);
  const [uploading, setUploading] = useState(false);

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

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setEmail(user.email || "");
  }, [user]);

  const initials = useMemo(() => {
    if (!user?.name) return "U";
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, [user?.name]);

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setIsError(false);
    try {
      await API.patch("/users/update-details", { name, email });
      setMessage("Profile details updated successfully.");
      await fetchUser();
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhoto = async (e) => {
    e.preventDefault();
    if (!photoFile) return;
    setUploading(true);
    setMessage("");
    setIsError(false);

    try {
      const formData = new FormData();
      formData.append("profilePhoto", photoFile);

      await API.patch("/users/update-profile-photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage("Profile photo updated successfully.");
      setPhotoFile(null);
      await fetchUser();
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.message || "Failed to upload photo.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-[#f8fafc] text-slate-900 pb-12">
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        {/* PAGE HEADER */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 mb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Account Settings
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">Profile Settings</h1>
          <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">
            Update your account details and manage your EquiPay avatar profile photo.
          </p>
        </div>

        {message && (
          <div
            className={`mb-6 flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold border ${
              isError
                ? "bg-rose-50 text-rose-600 border-rose-200/80"
                : "bg-emerald-50 text-emerald-700 border-emerald-200/80"
            }`}
          >
            {isError ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal Details */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-5 flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-600" />
                Personal Details
              </h2>

              <form onSubmit={handleSaveDetails} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 block">Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 block">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                      required
                    />
                  </div>
                </div>

                <button
                  disabled={saving}
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 h-10 w-full px-4 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 transition-colors duration-150 cursor-pointer mt-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          </section>

          {/* Profile Photo */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-600" />
                Profile Photo
              </h2>
              <p className="text-slate-600 text-xs mb-6 leading-relaxed">
                Upload an image to personalize your EquiPay profile badge avatar.
              </p>

              <div className="flex items-center gap-5 flex-wrap">
                {user?.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt="profile"
                    className="w-20 h-20 rounded-2xl object-cover border border-slate-200 bg-slate-50"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80 flex items-center justify-center font-bold text-xl">
                    {initials}
                  </div>
                )}

                <div className="flex-1 min-w-[220px]">
                  <form onSubmit={handleUploadPhoto} className="flex flex-col gap-3.5">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block">Choose image file</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                        className="mt-1.5 w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border file:border-slate-200 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100 transition-colors duration-150"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={uploading || !photoFile}
                      className="inline-flex items-center justify-center gap-2 h-10 w-full px-4 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 transition-colors duration-150 cursor-pointer"
                    >
                      {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                      {uploading ? "Uploading..." : "Upload New Photo"}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-4 text-xs text-slate-500 flex items-center gap-1.5 shrink-0">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              Standard secure environment token protections active.
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
