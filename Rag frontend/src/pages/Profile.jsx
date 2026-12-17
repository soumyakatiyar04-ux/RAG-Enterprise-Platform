import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  UserRound,
  Mail,
  ShieldCheck,
  Shield,
  CircleCheck,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
  LockKeyhole,
  Layers,
} from "lucide-react";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  // GET USER PROFILE
  useEffect(() => {
    const getProfile = async () => {
      try {
        // First Profile API Call
        let response = await fetch("http://localhost:8000/api/auth/profile", {
          credentials: "include",
        });

        // Check Access Token
        if (response.status === 401) {
          // Call Refresh API
          const refreshResponse = await fetch(
            "http://localhost:8000/api/auth/refresh",
            {
              method: "POST",
              credentials: "include",
            },
          );

          // Check Refresh Token
          if (!refreshResponse.ok) {
            localStorage.removeItem("user");
            navigate("/login");
            return;
          }

          // Call Profile API Again
          response = await fetch("http://localhost:8000/api/auth/profile", {
            credentials: "include",
          });
        }

        const data = await response.json();

        if (response.ok) {
          setUser(data.user);
        } else {
          localStorage.removeItem("user");
          setError(data.message);
          navigate("/login");
        }
      } catch (error) {
        setError("Unable to load profile");
        console.log(error);
      }
    };

    getProfile();
  }, [navigate]);

  // GET USER INITIALS
  const getInitials = (name) => {
    return (name || "User")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase();
  };

  // PROFILE INFORMATION
  const profileDetails = [
    {
      label: "Full Name",
      value: user?.name,
      icon: UserRound,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Email Address",
      value: user?.email,
      icon: Mail,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "Account Role",
      value: user?.role,
      icon: Shield,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Account Status",
      value: user?.status,
      icon: CircleCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6 text-[#0B1F40]">
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400 mb-2">Account / My Profile</p>

          <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>

          <p className="text-sm text-slate-500 mt-2">
            View your personal information and account details.
          </p>
        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center justify-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-[#0B1F40] transition-colors"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>
      </div>

      {/* ERROR STATE */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm"
        >
          <AlertCircle size={21} className="shrink-0" />

          <p>{error}</p>
        </div>
      )}

      {/* LOADING STATE */}
      {!user && !error && (
        <div className="bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center py-24">
          <LoaderCircle size={34} className="animate-spin text-blue-600" />

          <h3 className="text-sm font-semibold mt-5">Loading your profile</h3>

          <p className="text-xs text-slate-500 mt-2">
            Please wait while we fetch your account details.
          </p>
        </div>
      )}

      {/* PROFILE CONTENT */}
      {user && (
        <div className="space-y-6">
          {/* PROFILE HEADER CARD */}
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            {/* PROFILE COVER */}
            <div className="relative overflow-hidden bg-gradient-to-r from-[#0B1F40] to-[#17345F] min-h-[190px] p-6 sm:p-8">
              {/* BACKGROUND DECORATION */}
              <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />

              <div className="absolute -bottom-32 right-24 w-64 h-64 rounded-full bg-blue-500/10 pointer-events-none" />

              <div className="relative flex items-center justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2 text-blue-300">
                    <Layers size={17} />

                    <p className="text-xs font-semibold uppercase tracking-widest">
                      EnterpriseAI Account
                    </p>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-white mt-4">
                    Your personal workspace
                  </h2>

                  <p className="text-sm text-slate-300 mt-3">
                    View your account information and workspace access.
                  </p>
                </div>

                <div className="hidden sm:flex w-24 h-24 shrink-0 rounded-3xl border border-white/10 bg-white/10 items-center justify-center">
                  <ShieldCheck size={44} className="text-blue-200" />
                </div>
              </div>
            </div>

            {/* PROFILE DETAILS */}
            <div className="relative px-6 sm:px-8 pb-7">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-5">
                {/* PROFILE AVATAR */}
                <div className="-mt-10 w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl border-4 border-white bg-blue-100 text-[#17345F] shadow-md flex items-center justify-center">
                  <span className="text-3xl sm:text-4xl font-bold">
                    {getInitials(user.name)}
                  </span>
                </div>

                {/* USER NAME AND EMAIL */}
                <div className="flex-1 min-w-0 sm:pt-5">
                  <h2 className="text-2xl font-bold break-words">
                    {user.name}
                  </h2>

                  <p className="text-sm text-slate-500 mt-1.5 break-all">
                    {user.email}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    {/* ROLE */}
                    <span className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-100 text-blue-700 rounded-lg px-3 py-1.5 text-xs font-medium">
                      <Shield size={14} />

                      {user.role}
                    </span>

                    {/* ACCOUNT STATUS */}
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                        user.status === "Active"
                          ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                          : "bg-slate-100 border-slate-200 text-slate-600"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />

                      {user.status || "Unknown"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* PERSONAL INFORMATION */}
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            {/* SECTION HEADER */}
            <div className="flex items-center gap-4 border-b border-slate-100 p-5 sm:p-6">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                <UserRound size={24} />
              </div>

              <div>
                <h2 className="text-lg font-semibold">Personal Information</h2>

                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Your registered account details.
                </p>
              </div>
            </div>

            {/* PROFILE INFORMATION CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 sm:p-6">
              {profileDetails.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 hover:border-blue-200 transition-colors"
                  >
                    {/* INFORMATION ICON */}
                    <div
                      className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${item.color}`}
                    >
                      <Icon size={22} />
                    </div>

                    {/* INFORMATION VALUE */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-500">
                        {item.label}
                      </p>

                      <h3 className="text-sm sm:text-base font-semibold mt-2 break-words">
                        {item.value || "Not available"}
                      </h3>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ACCOUNT AND SECURITY */}
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            {/* SECTION HEADER */}
            <div className="flex items-center gap-4 p-5 sm:p-6 border-b border-slate-100">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                <LockKeyhole size={24} />
              </div>

              <div>
                <h2 className="text-lg font-semibold">Account & Security</h2>

                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Your authentication and workspace permissions.
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* AUTHENTICATION */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck size={21} />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-semibold">
                    Account Authentication
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-1.5">
                    Your account uses cookie-based authentication with access
                    and refresh tokens.
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100" />

              {/* ROLE BASED ACCESS */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Shield size={21} />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-semibold">Role-Based Access</h3>

                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-1.5">
                    Your workspace permissions are determined by your assigned
                    account role.
                  </p>

                  <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 rounded-md px-3 py-1.5 text-xs font-medium mt-3">
                    <Shield size={13} />

                    {user.role}
                  </span>
                </div>
              </div>

              {/* INFORMATION MESSAGE */}
              <div className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <AlertCircle
                  size={19}
                  className="text-slate-400 shrink-0 mt-0.5"
                />

                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  If you need to update your personal information, account role
                  or workspace permissions, please contact your administrator.
                </p>
              </div>
            </div>
          </section>

          {/* PAGE FOOTER */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4">
            <div className="flex items-center gap-2 text-slate-400">
              <Layers size={16} />

              <p className="text-xs">
                EnterpriseAI Knowledge Management Platform
              </p>
            </div>

            <button
              onClick={() => navigate("/dashboard")}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#0B1F40] text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-[#17345F] transition-colors"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
