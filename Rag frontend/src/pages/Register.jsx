import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  UserRound,
  UserRoundPlus,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Layers,
  Building2,
  Sparkles,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  Info,
  X,
} from "lucide-react";

import api from "../services/api";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // REGISTER USER
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password.trim()
    ) {
      setError("Please enter all required details");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      setSuccess(response.data.message || "Registered successfully");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // LEFT SIDE FEATURES
  const features = [
    {
      icon: UserRound,
      title: "Create your personal account",
      description: "Get started with your Employee account.",
    },
    {
      icon: Building2,
      title: "Set up your organization",
      description: "Create your enterprise knowledge workspace.",
    },
    {
      icon: Sparkles,
      title: "Explore AI-powered knowledge",
      description: "Discover answers from authorized documents.",
    },
  ];

  // COMMON INPUT STYLE
  const inputClass =
    "w-full border border-slate-200 bg-slate-50 rounded-xl pl-12 pr-4 py-3.5 text-sm text-slate-700 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all disabled:opacity-60";

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* LEFT SIDE - BRANDING */}
      <div className="hidden lg:flex relative overflow-hidden bg-[#0B1F40] text-white flex-col justify-between p-10 xl:p-14">
        {/* BACKGROUND DECORATION */}
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/5 pointer-events-none" />

        <div className="absolute -bottom-40 -left-40 w-[450px] h-[450px] rounded-full bg-blue-500/10 pointer-events-none" />

        {/* BRAND LOGO */}
        <div className="relative flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white text-[#0B1F40] flex items-center justify-center">
            <Layers size={27} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">EnterpriseAI</h1>

            <p className="text-xs text-slate-400 mt-1">Knowledge Assistant</p>
          </div>
        </div>

        {/* LEFT SIDE CONTENT */}
        <div className="relative max-w-xl py-10">
          {/* REGISTER ILLUSTRATION */}
          <div className="flex items-center justify-center gap-5 mb-10">
            <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
              <ShieldCheck size={27} className="text-blue-200" />
            </div>

            <div className="w-10 border-t-2 border-dashed border-blue-400/40" />

            <div className="relative w-28 h-28 rounded-3xl bg-blue-600 border border-blue-400 shadow-xl flex items-center justify-center">
              <UserRoundPlus size={52} className="text-white" />

              <div className="absolute -bottom-3 -right-3 w-10 h-10 rounded-xl bg-white text-blue-600 shadow-lg flex items-center justify-center">
                <CheckCircle size={23} />
              </div>
            </div>

            <div className="w-10 border-t-2 border-dashed border-blue-400/40" />

            <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
              <Building2 size={27} className="text-blue-200" />
            </div>
          </div>

          {/* WELCOME CONTENT */}
          <p className="text-xs font-semibold uppercase tracking-[3px] text-blue-300 mb-4">
            Get Started With EnterpriseAI
          </p>

          <h2 className="text-4xl xl:text-5xl font-bold leading-tight tracking-tight">
            Build your intelligent
            <span className="block text-blue-300 mt-2">workspace.</span>
          </h2>

          <p className="text-sm xl:text-base text-slate-300 leading-relaxed mt-5 max-w-lg">
            Bring your enterprise documents, knowledge and AI-powered
            conversations together in one centralized workspace.
          </p>

          {/* PLATFORM FEATURES */}
          <div className="space-y-5 mt-9">
            {features.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.title} className="flex items-center gap-4">
                  <div className="w-11 h-11 shrink-0 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                    <Icon size={21} className="text-blue-200" />
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-white">
                      {item.title}
                    </h3>

                    <p className="text-xs text-slate-400 mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* LEFT FOOTER */}
        <div className="relative border-t border-white/10 pt-5">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} EnterpriseAI. All rights reserved.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE - REGISTER FORM */}
      <div className="flex items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-md">
          {/* MOBILE BRAND LOGO */}
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-xl bg-[#0B1F40] text-white flex items-center justify-center">
              <Layers size={24} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#0B1F40]">EnterpriseAI</h2>

              <p className="text-xs text-slate-500">Knowledge Assistant</p>
            </div>
          </div>

          {/* REGISTER HEADER */}
          <div className="mb-7">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-[#17345F] flex items-center justify-center mb-5">
              <UserRoundPlus size={28} />
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F40]">
              Create your account
            </h1>

            <p className="text-sm text-slate-500 mt-3 leading-relaxed">
              Enter your details to get started with your enterprise workspace.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 mb-5 text-sm"
            >
              <AlertCircle size={19} className="shrink-0" />

              <p className="flex-1">{error}</p>

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {success && (
            <div
              role="status"
              className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 mb-5 text-sm"
            >
              <CheckCircle size={21} className="shrink-0" />

              <div>
                <p className="font-medium">{success}</p>

                <p className="text-xs mt-1">
                  Redirecting you to the login page...
                </p>
              </div>
            </div>
          )}

          {/* REGISTER FORM */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* FULL NAME */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Full Name
                <span className="ml-2 text-xs font-normal text-slate-400">
                  Required
                </span>
              </label>

              <div className="relative">
                <UserRound
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  disabled={loading || !!success}
                  autoComplete="name"
                  className={inputClass}
                />
              </div>
            </div>

            {/* EMAIL ADDRESS */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Email Address
                <span className="ml-2 text-xs font-normal text-slate-400">
                  Required
                </span>
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  required
                  disabled={loading || !!success}
                  autoComplete="email"
                  className={inputClass}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Password
                <span className="ml-2 text-xs font-normal text-slate-400">
                  Required
                </span>
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create your password"
                  required
                  disabled={loading || !!success}
                  autoComplete="new-password"
                  className={`${inputClass} !pr-12`}
                />

                {/* SHOW / HIDE PASSWORD */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1F40]"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              <p className="text-xs text-slate-400 mt-2">
                Choose a strong password for your account.
              </p>
            </div>

            {/* EMPLOYEE ROLE INFORMATION */}
            <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl p-3.5">
              <Info size={19} className="text-blue-600 shrink-0 mt-0.5" />

              <div>
                <h3 className="text-xs font-semibold text-blue-900">
                  Account Information
                </h3>

                <p className="text-xs text-blue-700 leading-relaxed mt-1">
                  Your account starts as an Employee. You can create your
                  organization after signing in.
                </p>
              </div>
            </div>

            {/* REGISTER BUTTON */}
            <button
              type="submit"
              disabled={loading || !!success}
              className="w-full flex items-center justify-center gap-3 bg-[#0B1F40] hover:bg-[#17345F] text-white rounded-xl py-3.5 text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Creating account...
                </>
              ) : success ? (
                <>
                  <CheckCircle size={19} />
                  Account Created
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          {/* LOGIN LINK */}
          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
            >
              Sign in
            </Link>
          </p>

          {/* SECURITY FOOTER */}
          <div className="border-t border-slate-200 mt-7 pt-5">
            <div className="flex items-center justify-center gap-2 text-slate-400">
              <ShieldCheck size={17} />

              <p className="text-xs">Secure account registration</p>
            </div>

            <p className="text-center text-xs text-slate-400 mt-3">
              EnterpriseAI Knowledge Management Platform
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;