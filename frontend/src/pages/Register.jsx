import { useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import { User, Mail, Lock, Camera, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profilePhoto, setProfilePhoto] = useState(null);

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!profilePhoto) {
      setMessage("Please upload a profile photo");
      setIsError(true);
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("profilePhoto", profilePhoto);

      const res = await API.post("/users/register", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        // FIX 1: Increase timeout to 30 seconds (30000ms) to allow larger image binary uploads
        timeout: 30000, 
        // FIX 2: Tell Axios to differentiate between real structural timeouts vs browser aborts
        transitional: {
          clarifyTimeoutError: true,
        },
      });

      setMessage(res.data.message || "Registration successful!");
      setIsError(false);

      setTimeout(() => {
        navigate("/login");
      }, 1200);

      return; 

    } catch (err) {
      // Check for both the old Axios error code and the clarified ETIMEDOUT code
      if (err.code === "ECONNABORTED" || err.code === "ETIMEDOUT") {
        setMessage("Upload took too long. Please compress your photo or try a faster connection.");
      } else {
        setMessage(err.response?.data?.message || "Registration failed");
      }
      
      setIsError(true);
      setLoading(false); 
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-12 relative">
      {/* Subtle Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-emerald-600/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-emerald-600/5 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md page-transition">
        {/* Header Section */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 leading-tight">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign up to get started splitting bills
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          
          {/* Message Alert Banners */}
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

          <form onSubmit={handleRegister} className="space-y-4">
            
            {/* Custom Interactive Avatar Uploader */}
            <div className="flex flex-col items-center pb-2">
              <label className="group relative cursor-pointer focus-within:ring-2 focus-within:ring-emerald-600 focus-within:ring-offset-2 rounded-full outline-none">
                <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-dashed border-emerald-200 bg-slate-50 transition-colors duration-150 group-hover:border-emerald-600 group-hover:bg-emerald-50/50">
                  <img
                    src={
                      profilePhoto
                        ? URL.createObjectURL(profilePhoto)
                        : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                    }
                    alt="profile"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900/35 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                    <Camera className="h-6 w-6 text-white" />
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProfilePhoto(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
              <span className="mt-2 text-xs font-semibold text-emerald-600">
                Upload your photo
              </span>
            </div>

            {/* Name Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 block">Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                />
              </div>
            </div>

            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-colors duration-150"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 h-10 w-full px-4 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 transition-colors duration-150 cursor-pointer mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          {/* Footer Navigation */}
          <div className="mt-6 text-center text-xs font-medium text-slate-600">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              className="cursor-pointer font-semibold text-emerald-600 hover:text-emerald-700 transition-colors duration-150"
            >
              Sign In
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}