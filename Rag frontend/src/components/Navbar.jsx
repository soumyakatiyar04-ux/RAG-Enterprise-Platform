import { useNavigate } from "react-router-dom";
import { LogOut, UserRound } from "lucide-react";
import axios from "axios";

function Navbar({ user }) {
  const navigate = useNavigate();

  // Logout Function
  const handleLogout = async () => {
    try {
      const response = await axios.post(
        "http://localhost:8000/api/auth/logout",
        {},
        {
          withCredentials: true,
        },
      );

      if (response.status === 200) {
        localStorage.removeItem("user");
        localStorage.removeItem("userData");

        alert("Logout Successfully");

        navigate("/login");
      }
    } catch (error) {
      console.log(error);

      alert(error.response?.data?.message || "Logout failed");
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex items-center justify-between gap-4">
      {/* Left Side */}
      <div>
        <h2 className="text-lg md:text-xl font-semibold text-[#0B1F40]">
          Welcome back, {user?.name || "User"}!
        </h2>

        <p className="hidden md:block text-sm text-slate-500 mt-1">
          Manage and monitor your enterprise workspace.
        </p>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-3 md:gap-5">
        {/* User Profile */}
        <button
          onClick={() => navigate("/profile")}
          className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50 transition-colors"
        >
          {/* Profile Icon */}
          <div className="w-11 h-11 shrink-0 bg-blue-50 border border-blue-100 text-[#17345F] rounded-full flex items-center justify-center">
            <UserRound size={21} />
          </div>

          {/* User Details */}
          <div className="hidden sm:block text-left">
            <p className="text-sm font-semibold text-[#0B1F40]">{user?.name}</p>

            <p className="text-xs text-slate-500 mt-1">{user?.role}</p>
          </div>
        </button>

        {/* Divider */}
        <div className="hidden sm:block h-9 w-px bg-slate-200"></div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="flex items-center justify-center gap-2 bg-red-50 border border-red-100 text-red-600 px-3 md:px-4 py-2.5 rounded-lg hover:bg-red-100 transition-colors"
        >
          <LogOut size={18} />

          <span className="hidden sm:block text-sm font-medium">Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;