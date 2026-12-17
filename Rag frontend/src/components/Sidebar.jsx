import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  Building2,
  Users,
  BookOpen,
  FileText,
  MessageSquare,
  BarChart3,
  Shield,
  Layers,
  History,
} from "lucide-react";

function Sidebar({ user }) {
  // Get logged-in user
  const savedUser = JSON.parse(localStorage.getItem("user") || "null");

  const currentUser = user || savedUser;
  const role = currentUser?.role;

  // Check Roles
  const isSuperAdmin = role === "Super Admin";
  const isOrgAdmin = role === "Organization Admin";
  const isKnowledgeManager = role === "Knowledge Manager";
  const isEmployee = role === "Employee";

  const isAdmin = isSuperAdmin || isOrgAdmin;

  // Common Link Style
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg
    text-sm font-medium transition-colors border-l-2 ${
      isActive
        ? "bg-[#17345F] text-white border-blue-400"
        : "text-slate-300 border-transparent hover:bg-white/5 hover:text-white"
    }`;

  return (
    <aside className="w-64 h-screen sticky top-0 bg-[#101D35] text-white flex flex-col shrink-0">
      {/* Brand */}
      <div className="px-5 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center">
            <Layers size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              Enterprise
              <span className="text-blue-400">AI</span>
            </h1>

            <p className="text-[11px] text-slate-400 mt-1">
              Knowledge Platform
            </p>
          </div>
        </div>
      </div>

      {/* User Profile */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3">
          <div className="w-10 h-10 shrink-0 rounded-lg bg-blue-600 flex items-center justify-center text-lg font-semibold">
            {currentUser?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">
              {currentUser?.name || "User"}
            </p>

            <p className="text-xs text-slate-400 mt-1">{role || "User"}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {/* Workspace */}
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-4 mb-3">
          Workspace
        </p>

        {/* Dashboard */}
        {isAdmin && (
          <NavLink to="/dashboard" className={linkClass}>
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>
        )}

        {/* Organizations */}
        {(isAdmin || (isEmployee && !currentUser?.organizationId)) && (
          <NavLink to="/organizations" className={linkClass}>
            <Building2 size={18} />
            Organizations
          </NavLink>
        )}

        {/* Users */}
        {isAdmin && (
          <NavLink to="/users" className={linkClass}>
            <Users size={18} />
            Users
          </NavLink>
        )}

        {/* Knowledge Bases */}
        {isAdmin && (
          <NavLink to="/knowledge-bases" className={linkClass}>
            <BookOpen size={18} />
            Knowledge Bases
          </NavLink>
        )}

        {/* Documents */}
        {(isAdmin || isKnowledgeManager) && (
          <NavLink to="/documents" className={linkClass}>
            <FileText size={18} />
            Documents
          </NavLink>
        )}

        {/* AI Assistant */}
        {(isOrgAdmin || isKnowledgeManager || isEmployee) && (
          <div className="pt-5 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-4 mb-3">
              AI Assistant
            </p>

            <NavLink to="/chat" className={linkClass}>
              <MessageSquare size={18} />
              AI Chat
            </NavLink>

            <NavLink to="/chat-history" className={linkClass}>
              <History size={18} />
              Chat History
            </NavLink>
          </div>
        )}

        {/* Administration */}
        {isAdmin && (
          <div className="pt-5 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-4 mb-3">
              Administration
            </p>

            <NavLink to="/analytics" className={linkClass}>
              <BarChart3 size={18} />
              Analytics
            </NavLink>

            <NavLink to="/admin" className={linkClass}>
              <Shield size={18} />
              Admin Management
            </NavLink>
          </div>
        )}

        {/* Account */}
        <div className="pt-5 mt-4 border-t border-white/10">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-4 mb-3">
            Account
          </p>

          <NavLink to="/profile" className={linkClass}>
            <UserRound size={18} />
            My Profile
          </NavLink>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10">
        <div className="bg-white/5 border border-white/10 rounded-xl p-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-400"></div>

            <p className="text-xs font-medium text-slate-200">
              Enterprise Workspace
            </p>
          </div>

          <p className="text-[10px] text-slate-400 mt-2">
            Intelligent Knowledge Management
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;