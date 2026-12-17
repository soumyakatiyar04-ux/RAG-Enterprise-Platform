import { useNavigate } from "react-router-dom";

import {
  MessageSquare,
  BookOpen,
  FileText,
  Users,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ShieldCheck,
  Bot,
  Sparkles,
  UploadCloud,
  Database,
  FileCheck,
  ChevronRight,
  Building2,
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const role = user?.role;

  const isSuperAdmin = role === "Super Admin";
  const isOrgAdmin = role === "Organization Admin";

  const isAdmin = isSuperAdmin || isOrgAdmin;

  // Quick Access Cards
  const dashboardCards = [
    {
      title: "AI Chat",
      description: "Ask questions from your knowledge bases.",
      icon: MessageSquare,
      path: "/chat",
      color: "bg-blue-50 text-blue-600",
      show: isOrgAdmin,
    },
    {
      title: "Organizations",
      description: "Manage your enterprise organizations.",
      icon: Building2,
      path: "/organizations",
      color: "bg-indigo-50 text-indigo-600",
      show: isAdmin,
    },
    {
      title: "Knowledge Bases",
      description: "Organize and manage your enterprise knowledge.",
      icon: BookOpen,
      path: "/knowledge-bases",
      color: "bg-purple-50 text-purple-600",
      show: isAdmin,
    },
    {
      title: "Documents",
      description: "Upload, process and manage your documents.",
      icon: FileText,
      path: "/documents",
      color: "bg-green-50 text-green-600",
      show: isAdmin,
    },
    {
      title: "Users",
      description: "Manage user accounts and access permissions.",
      icon: Users,
      path: "/users",
      color: "bg-orange-50 text-orange-600",
      show: isAdmin,
    },
    {
      title: "Analytics",
      description: "Monitor platform usage and AI performance.",
      icon: BarChart3,
      path: "/analytics",
      color: "bg-cyan-50 text-cyan-600",
      show: isAdmin,
    },
    {
      title: "Admin Management",
      description: "Manage resources, AI settings and audit logs.",
      icon: ShieldCheck,
      path: "/admin",
      color: "bg-indigo-50 text-indigo-600",
      show: isAdmin,
    },
  ];

  // RAG Workflow
  const workflow = [
    {
      title: "Upload Documents",
      description: "Add your enterprise documents.",
      icon: UploadCloud,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Build Knowledge",
      description: "Process and organize information.",
      icon: Database,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Ask Questions",
      description: "Search information using AI.",
      icon: MessageSquare,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      title: "Get Answers",
      description: "Receive answers with source references.",
      icon: FileCheck,
      color: "bg-green-50 text-green-600",
    },
  ];

  return (
    <div className="space-y-7 text-[#0B1F40]">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>

        <p className="text-sm text-slate-500 mt-1">
          Overview of your enterprise workspace.
        </p>
      </div>

      {/* WELCOME BANNER */}
      <section className="relative bg-[#0B1F40] rounded-2xl overflow-hidden shadow-sm">
        {/* Background Decoration */}
        <div className="absolute -top-24 -right-20 w-72 h-72 rounded-full bg-white/5 pointer-events-none"></div>

        <div className="absolute -bottom-32 right-32 w-72 h-72 rounded-full bg-white/5 pointer-events-none"></div>

        <div className="relative flex items-center justify-between gap-6 p-6 sm:p-8 lg:p-10">
          {/* Welcome Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-blue-300">
              <Sparkles size={17} />

              <p className="text-xs font-semibold tracking-widest uppercase">
                Your Enterprise Workspace
              </p>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mt-5 break-words">
              Welcome back, {user?.name || "User"}!
            </h2>

            <p className="text-sm sm:text-base text-slate-300 mt-4 max-w-2xl leading-relaxed">
              Manage your knowledge, organize documents and discover insights
              with your enterprise AI knowledge assistant.
            </p>

            {/* User Role */}
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <span className="inline-flex items-center gap-2 bg-white/10 border border-white/10 text-blue-100 px-3 py-2 rounded-lg text-xs font-medium">
                <ShieldCheck size={16} />

                {user?.role || "User"}
              </span>

              <span className="inline-flex items-center gap-2 bg-white/10 border border-white/10 text-slate-200 px-3 py-2 rounded-lg text-xs font-medium">
                <Building2 size={16} />
                Enterprise Workspace
              </span>
            </div>

            {/* Quick Action */}
            {isOrgAdmin && (
              <button
                onClick={() => navigate("/chat")}
                className="mt-7 inline-flex items-center justify-center gap-2 bg-white text-[#0B1F40] px-5 py-3 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-colors"
              >
                <MessageSquare size={18} />
                Start AI Chat
                <ArrowRight size={17} />
              </button>
            )}

            {isSuperAdmin && (
              <button
                onClick={() => navigate("/organizations")}
                className="mt-7 inline-flex items-center justify-center gap-2 bg-white text-[#0B1F40] px-5 py-3 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-colors"
              >
                <Building2 size={18} />
                Manage Organizations
                <ArrowRight size={17} />
              </button>
            )}
          </div>

          {/* AI Illustration */}
          <div className="hidden lg:flex items-center justify-center w-56 shrink-0">
            <div className="relative w-48 h-48 rounded-full border border-white/10 flex items-center justify-center">
              <div className="w-36 h-36 rounded-full border border-dashed border-white/20 flex items-center justify-center">
                <div className="w-24 h-24 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center">
                  <Bot size={52} className="text-blue-200" />
                </div>
              </div>

              <div className="absolute top-0 left-2 w-12 h-12 rounded-xl bg-[#17345F] border border-white/10 flex items-center justify-center">
                <FileText size={23} className="text-blue-200" />
              </div>

              <div className="absolute top-0 right-2 w-12 h-12 rounded-xl bg-[#17345F] border border-white/10 flex items-center justify-center">
                <Database size={23} className="text-blue-200" />
              </div>

              <div className="absolute bottom-0 left-2 w-12 h-12 rounded-xl bg-[#17345F] border border-white/10 flex items-center justify-center">
                <BookOpen size={23} className="text-blue-200" />
              </div>

              <div className="absolute bottom-0 right-2 w-12 h-12 rounded-xl bg-[#17345F] border border-white/10 flex items-center justify-center">
                <MessageSquare size={23} className="text-blue-200" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK ACCESS SECTION */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Quick Access
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Everything you need to manage your workspace.
            </p>
          </div>
        </div>

        {/* QUICK ACCESS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {dashboardCards
            .filter((card) => card.show)
            .map((card) => {
              const Icon = card.icon;

              return (
                <button
                  key={card.title}
                  onClick={() => navigate(card.path)}
                  className="group flex flex-col text-left bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
                >
                  {/* Card Icon */}
                  <div className="flex items-center justify-between w-full">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}
                    >
                      <Icon size={24} />
                    </div>

                    <ArrowUpRight
                      size={19}
                      className="text-slate-400 group-hover:text-blue-600 transition-colors"
                    />
                  </div>

                  {/* Card Title */}
                  <h3 className="text-base font-semibold text-[#0B1F40] mt-5">
                    {card.title}
                  </h3>

                  {/* Card Description */}
                  <p className="text-sm text-slate-500 mt-2 mb-5 leading-relaxed flex-1">
                    {card.description}
                  </p>

                  {/* Card Footer */}
                  <div className="w-full border-t border-slate-100 pt-4 mt-auto">
                    <div className="flex items-center justify-between text-sm font-medium text-[#17345F]">
                      <span>Open workspace</span>

                      <ArrowRight
                        size={17}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </div>
                  </div>
                </button>
              );
            })}
        </div>
      </section>

      {/* RAG INFORMATION SECTION */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {/* Section Header */}
        <div className="flex items-center gap-4 p-5 sm:p-6 border-b border-slate-200">
          <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
            <Sparkles size={25} />
          </div>

          <div>
            <h2 className="font-semibold text-[#0B1F40]">
              How Your AI Assistant Works
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Powered by Retrieval-Augmented Generation (RAG)
            </p>
          </div>
        </div>

        {/* Workflow Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 p-5 sm:p-6">
          {workflow.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="relative flex flex-col items-center text-center p-4"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center ${item.color}`}
                >
                  <Icon size={26} />
                </div>

                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-4">
                  Step {index + 1}
                </p>

                <h3 className="text-sm font-semibold text-[#0B1F40] mt-2">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-500 leading-relaxed mt-2">
                  {item.description}
                </p>

                {/* Arrow Between Steps */}
                {index !== workflow.length - 1 && (
                  <ChevronRight
                    size={22}
                    className="hidden xl:block absolute -right-5 top-8 text-slate-300"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* About RAG */}
        <div className="bg-slate-50 border-t border-slate-200 px-5 sm:px-6 py-5">
          <p className="text-sm text-slate-600 leading-relaxed">
            Your AI assistant uses Retrieval-Augmented Generation (RAG) to find
            relevant information from authorized documents and generate
            contextual answers with source references.
          </p>
        </div>
      </section>

      {/* DASHBOARD FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <p className="text-xs text-slate-400">
          EnterpriseAI — Knowledge Assistant
        </p>

        <p className="text-xs text-slate-400">Enterprise RAG Platform</p>
      </div>
    </div>
  );
}

export default Dashboard;