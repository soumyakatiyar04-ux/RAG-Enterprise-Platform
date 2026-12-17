import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Layers,
  ShieldCheck,
  Database,
  Sparkles,
  LogIn,
  LoaderCircle,
  AlertCircle,
  X,
  FileText,
} from "lucide-react";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Save user details
        localStorage.setItem("user", JSON.stringify(data.user));

        navigate("/dashboard");
      } else {
        setError(data.message || "Login failed");
      }
    } catch (error) {
      setError("Something went wrong. Please try again.");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // LEFT SIDE FEATURES
  const features = [
    {
      icon: ShieldCheck,
      title: "Secure enterprise workspace",
      description: "Role-based access to your knowledge.",
    },
    {
      icon: Database,
      title: "Centralized knowledge management",
      description: "Organize your enterprise documents.",
    },
    {
      icon: Sparkles,
      title: "Intelligent AI-powered answers",
      description: "Find relevant information faster.",
    },
  ];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* LEFT SIDE - BRANDING */}
      <div className="hidden lg:flex relative overflow-hidden bg-[#0B1F40] text-white flex-col justify-between p-10 xl:p-14">
        {/* Background Decoration */}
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
          {/* AI Illustration */}
          <div className="flex items-center justify-center gap-5 mb-10">
            <div className="space-y-5">
              <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                <FileText size={25} className="text-blue-200" />
              </div>

              <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                <Database size={25} className="text-blue-200" />
              </div>
            </div>

            <div className="w-10 border-t-2 border-dashed border-blue-400/40" />

            <div className="w-28 h-28 rounded-3xl bg-blue-600 border border-blue-400 shadow-xl shadow-blue-900/30 flex items-center justify-center">
              <Sparkles size={52} className="text-white" />
            </div>

            <div className="w-10 border-t-2 border-dashed border-blue-400/40" />

            <div className="space-y-5">
              <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                <Layers size={25} className="text-blue-200" />
              </div>

              <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                <ShieldCheck size={25} className="text-blue-200" />
              </div>
            </div>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[3px] text-blue-300 mb-4">
            Enterprise Knowledge Platform
          </p>

          <h2 className="text-4xl xl:text-5xl font-bold leading-tight tracking-tight">
            Your enterprise knowledge.
            <span className="block text-blue-300 mt-2">Powered by AI.</span>
          </h2>

          <p className="text-sm xl:text-base text-slate-300 leading-relaxed mt-5 max-w-lg">
            Connect your documents, discover insights and get intelligent
            answers from your organization's knowledge in one secure workspace.
          </p>

          {/* FEATURES */}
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

      {/* RIGHT SIDE - LOGIN FORM */}
      <div className="flex items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-md">
          {/* MOBILE BRAND LOGO */}
          <div className="flex lg:hidden items-center gap-3 mb-10">
            <div className="w-11 h-11 rounded-xl bg-[#0B1F40] text-white flex items-center justify-center">
              <Layers size={24} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#0B1F40]">EnterpriseAI</h2>

              <p className="text-xs text-slate-500">Knowledge Assistant</p>
            </div>
          </div>

          {/* LOGIN HEADER */}
          <div className="mb-8">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-[#17345F] flex items-center justify-center mb-6">
              <LogIn size={28} />
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F40]">
              Welcome back
            </h1>

            <p className="text-sm text-slate-500 mt-3 leading-relaxed">
              Enter your credentials to access your enterprise workspace.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 mb-6 text-sm"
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

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />

                <input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  autoComplete="email"
                  className="w-full border border-slate-200 bg-slate-50 rounded-xl pl-12 pr-4 py-3.5 text-sm text-slate-700 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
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
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  autoComplete="current-password"
                  className="w-full border border-slate-200 bg-slate-50 rounded-xl pl-12 pr-12 py-3.5 text-sm text-slate-700 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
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
            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-[#0B1F40] hover:bg-[#17345F] text-white rounded-xl py-3.5 text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          {/* REGISTER LINK */}
          <p className="text-center text-sm text-slate-500 mt-7">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
            >
              Create account
            </Link>
          </p>

          {/* SECURITY FOOTER */}
          <div className="border-t border-slate-200 mt-9 pt-6">
            <div className="flex items-center justify-center gap-2 text-slate-400">
              <ShieldCheck size={17} />

              <p className="text-xs">Secure workspace access</p>
            </div>

            <p className="text-center text-xs text-slate-400 mt-3">
              EnterpriseAI Knowledge Management Platform
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;