import { useEffect, useState } from "react";

import {
  Users as UsersIcon,
  UserPlus,
  UserRound,
  UserCheck,
  RefreshCw,
  Trash2,
  Search,
  BookOpen,
  ShieldCheck,
  Building2,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  X,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  Info,
} from "lucide-react";

import api from "../services/api";

const Users = () => {
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const isSuperAdmin = currentUser?.role === "Super Admin";

  const [users, setUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: isSuperAdmin ? "Organization Admin" : "Employee",
    organizationId: "",
  });

  // GET USERS
  const getUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users");

      setUsers(response.data.users || []);
    } catch (error) {
      setError(error.response?.data?.message || "Users load failed");
    } finally {
      setLoading(false);
    }
  };

  // GET ORGANIZATIONS
  const getOrganizations = async () => {
    if (!isSuperAdmin) return;

    try {
      const response = await api.get("/organization");

      setOrganizations(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setError(error.response?.data?.message || "Organizations load failed");
    }
  };

  useEffect(() => {
    getUsers();
    getOrganizations();
  }, []);

  // HANDLE FORM INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // OPEN ADD USER FORM
  const openForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: isSuperAdmin ? "Organization Admin" : "Employee",
      organizationId: "",
    });

    setShowPassword(false);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setShowPassword(false);
    setError("");
  };

  // CREATE USER
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password.trim() ||
      !formData.role
    ) {
      setError("Please enter all required details");
      return;
    }

    if (isSuperAdmin && !formData.organizationId) {
      setError("Please select an organization");
      return;
    }

    try {
      setSaving(true);

      await api.post("/users", {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
      });

      setSuccess("User account created successfully");

      setShowForm(false);

      await getUsers();
    } catch (error) {
      setError(error.response?.data?.message || "User creation failed");
    } finally {
      setSaving(false);
    }
  };

  // CHANGE USER ROLE
  const handleRoleChange = async (id, role) => {
    try {
      setError("");
      setSuccess("");

      await api.put(`/users/${id}/role`, {
        role,
      });

      setSuccess("User role updated successfully");

      await getUsers();
    } catch (error) {
      setError(error.response?.data?.message || "Role update failed");
    }
  };

  // CHANGE USER ORGANIZATION
  const handleOrganizationChange = async (id, role, organizationId) => {
    try {
      setError("");
      setSuccess("");

      await api.put(`/users/${id}/role`, {
        role,
        organizationId,
      });

      setSuccess("Organization assigned successfully");

      await getUsers();
    } catch (error) {
      setError(
        error.response?.data?.message || "Organization assignment failed",
      );
    }
  };

  // DELETE USER
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?",
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/users/${id}`);

      setSuccess("User deleted successfully");

      await getUsers();
    } catch (error) {
      setError(error.response?.data?.message || "User delete failed");
    }
  };

  // SEARCH AND FILTER USERS
  const filteredUsers = users.filter((item) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (item.name || "").toLowerCase().includes(searchText) ||
      (item.email || "").toLowerCase().includes(searchText);

    const matchesRole = roleFilter === "All" || item.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setRoleFilter("All");
  };

  // USER INITIALS
  const getInitials = (name) => {
    return (name || "User")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase();
  };

  // ROLE BASED AVATAR COLORS
  const getRoleColor = (role) => {
    if (role === "Super Admin") {
      return "bg-orange-50 text-orange-600";
    }

    if (role === "Organization Admin") {
      return "bg-blue-50 text-blue-600";
    }

    if (role === "Knowledge Manager") {
      return "bg-purple-50 text-purple-600";
    }

    return "bg-emerald-50 text-emerald-600";
  };

  // USER STATISTICS
  const stats = [
    {
      title: "Total Users",
      value: users.length,
      description: "Registered accounts",
      icon: UsersIcon,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Users",
      value: users.filter((item) => item.status === "Active").length,
      description: "Active accounts",
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Knowledge Managers",
      value: users.filter((item) => item.role === "Knowledge Manager").length,
      description: "Knowledge management",
      icon: BookOpen,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Employees",
      value: users.filter((item) => item.role === "Employee").length,
      description: "Employee accounts",
      icon: UserRound,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  // COMMON INPUT STYLE
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60";

  // COMMON TABLE SELECT STYLE
  const selectClass =
    "w-full min-w-[155px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 outline-none focus:border-blue-500";

  return (
    <div className="space-y-6 text-[#0B1F40]">
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400 mb-2">Workspace / Users</p>

          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>

          <p className="text-sm text-slate-500 mt-2">
            {isSuperAdmin
              ? "Manage users and administrators across all organizations."
              : "Manage employees and knowledge managers in your organization."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              getUsers();
              getOrganizations();
            }}
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={openForm}
            className="flex items-center justify-center gap-2 bg-[#0B1F40] text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-[#17345F] shadow-sm"
          >
            <UserPlus size={18} />
            Add User
          </button>
        </div>
      </div>

      {/* USER MANAGEMENT BANNER */}
      <section className="relative overflow-hidden bg-[#0B1F40] rounded-2xl p-6 sm:p-8">
        {/* BACKGROUND DECORATION */}
        <div className="absolute -top-24 -right-20 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />

        <div className="absolute -bottom-40 right-24 w-80 h-80 rounded-full bg-blue-500/10 pointer-events-none" />

        <div className="relative flex items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-blue-300">
              <ShieldCheck size={18} />

              <p className="text-xs font-semibold uppercase tracking-widest">
                Team & Access Management
              </p>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-4">
              Manage your enterprise team.
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed mt-3 max-w-xl">
              Manage user accounts, assign roles and organize workspace access
              from one centralized platform.
            </p>

            <button
              onClick={openForm}
              className="mt-5 inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-white/20"
            >
              <UserPlus size={18} />
              Create User Account
            </button>
          </div>

          <div className="hidden sm:flex w-28 h-28 lg:w-36 lg:h-36 shrink-0 rounded-3xl bg-white/5 border border-white/10 items-center justify-center">
            <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center">
              <UsersIcon size={45} className="text-blue-200" />
            </div>
          </div>
        </div>
      </section>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div
          role="status"
          className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-700"
        >
          <CheckCircle size={20} className="shrink-0" />

          <p className="flex-1">{success}</p>

          <button
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && !showForm && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600"
        >
          <AlertCircle size={20} className="shrink-0" />

          <p className="flex-1">{error}</p>

          <button
            onClick={() => setError("")}
            aria-label="Dismiss error message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* STATISTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="text-3xl font-bold mt-3">
                    {loading ? "—" : item.value}
                  </h2>

                  <p className="text-xs text-slate-400 mt-2">
                    {item.description}
                  </p>
                </div>

                <div
                  className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${item.color}`}
                >
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* USER DIRECTORY */}
      <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* TABLE HEADER */}
        <div className="p-5 sm:p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
              <UsersIcon size={25} />
            </div>

            <div>
              <h2 className="text-lg font-semibold">User Directory</h2>

              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                View and manage registered team members.
              </p>
            </div>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="flex flex-col lg:flex-row gap-3 mt-5">
            {/* SEARCH INPUT */}
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email..."
                aria-label="Search users"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-11 py-3 text-sm outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {/* ROLE FILTER */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter users by role"
              className="w-full lg:w-52 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none focus:border-blue-500"
            >
              <option value="All">All Roles</option>

              {isSuperAdmin && <option value="Super Admin">Super Admin</option>}

              <option value="Organization Admin">Organization Admin</option>

              <option value="Knowledge Manager">Knowledge Manager</option>

              <option value="Employee">Employee</option>
            </select>

            {/* CLEAR FILTERS */}
            {(search || roleFilter !== "All") && (
              <button
                onClick={clearFilters}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                <X size={16} />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* LOADING STATE */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <LoaderCircle size={34} className="animate-spin text-blue-600" />

            <h3 className="text-sm font-semibold mt-4">Loading users...</h3>

            <p className="text-xs text-slate-400 mt-2">
              Fetching your team members.
            </p>
          </div>
        ) : filteredUsers.length === 0 ? (
          /* EMPTY STATE */
          <div className="flex flex-col items-center justify-center text-center py-16 px-6">
            <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center">
              <UsersIcon size={38} className="text-slate-400" />
            </div>

            <h3 className="text-lg font-semibold mt-5">No users found</h3>

            <p className="text-sm text-slate-500 mt-2 max-w-sm">
              {error
                ? "Unable to load user information."
                : search || roleFilter !== "All"
                  ? "Try a different search or clear your filters."
                  : "Create a user account to get started with team management."}
            </p>

            {search || roleFilter !== "All" ? (
              <button
                onClick={clearFilters}
                className="mt-5 border border-slate-200 rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-slate-50"
              >
                Clear Filters
              </button>
            ) : (
              <button
                onClick={openForm}
                className="mt-5 flex items-center gap-2 bg-[#0B1F40] text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-[#17345F]"
              >
                <UserPlus size={18} />
                Add User
              </button>
            )}
          </div>
        ) : (
          /* USERS TABLE */
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              {/* TABLE HEAD */}
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-4">User</th>

                  {isSuperAdmin && <th className="px-5 py-4">Organization</th>}

                  <th className="px-5 py-4">Role</th>

                  <th className="px-5 py-4">Status</th>

                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>

              {/* TABLE BODY */}
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((item) => {
                  const isOrganizationAdmin =
                    item.role === "Organization Admin";

                  const canManageUser =
                    item.role !== "Super Admin" &&
                    (isSuperAdmin || !isOrganizationAdmin);

                  const organizationId =
                    typeof item.organizationId === "string"
                      ? item.organizationId
                      : item.organizationId?._id || "";

                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      {/* USER DETAILS */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center font-semibold ${getRoleColor(
                              item.role,
                            )}`}
                          >
                            {getInitials(item.name)}
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-[#0B1F40]">
                              {item.name}
                            </h3>

                            <div className="flex items-center gap-1.5 mt-1">
                              <Mail size={13} className="text-slate-400" />

                              <p className="text-xs text-slate-500">
                                {item.email}
                              </p>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* ORGANIZATION */}
                      {isSuperAdmin && (
                        <td className="px-5 py-5">
                          {canManageUser ? (
                            <select
                              value={organizationId}
                              onChange={(e) =>
                                handleOrganizationChange(
                                  item._id,
                                  item.role,
                                  e.target.value,
                                )
                              }
                              aria-label={`Organization for ${item.name}`}
                              className={selectClass}
                            >
                              <option value="" disabled>
                                Select Organization
                              </option>

                              {organizations.map((org) => (
                                <option key={org._id} value={org._id}>
                                  {org.organizationName}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-xs text-slate-500">
                              {item.organizationId?.organizationName || "—"}
                            </span>
                          )}
                        </td>
                      )}

                      {/* USER ROLE */}
                      <td className="px-5 py-5">
                        {canManageUser ? (
                          <select
                            value={item.role}
                            onChange={(e) =>
                              handleRoleChange(item._id, e.target.value)
                            }
                            aria-label={`Role for ${item.name}`}
                            className={selectClass}
                          >
                            {isSuperAdmin && (
                              <option value="Organization Admin">
                                Organization Admin
                              </option>
                            )}

                            <option value="Knowledge Manager">
                              Knowledge Manager
                            </option>

                            <option value="Employee">Employee</option>
                          </select>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium ${getRoleColor(
                              item.role,
                            )}`}
                          >
                            <ShieldCheck size={14} />

                            {item.role}
                          </span>
                        )}
                      </td>

                      {/* USER STATUS */}
                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
                            item.status === "Active"
                              ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                              : "bg-slate-100 border-slate-200 text-slate-600"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />

                          {item.status || "Unknown"}
                        </span>
                      </td>

                      {/* USER ACTION */}
                      <td className="px-6 py-5">
                        <div className="flex justify-end">
                          {canManageUser ? (
                            <button
                              onClick={() => handleDelete(item._id)}
                              title="Delete User"
                              aria-label={`Delete ${item.name}`}
                              className="w-9 h-9 rounded-lg border border-red-100 bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 hover:text-red-700 transition-colors"
                            >
                              <Trash2 size={17} />
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                              <ShieldCheck size={15} />
                              Protected
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border-t border-slate-200 px-5 sm:px-6 py-4">
          <p className="text-xs text-slate-500">
            {loading
              ? "Loading records..."
              : `Showing ${filteredUsers.length} of ${users.length} users`}
          </p>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck size={15} />
            Role-based access management
          </div>
        </div>
      </section>

      {/* INFORMATION SECTION */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>

          <div>
            <h3 className="text-sm font-semibold">User Roles & Permissions</h3>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-2">
              Users can access workspace features according to their assigned
              roles. Organization administrators manage their team members,
              while Super Admins manage users across organizations.
            </p>
          </div>
        </div>
      </section>

      {/* CREATE USER MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSubmit}
            role="dialog"
            aria-modal="true"
            aria-label="Create user account"
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                  <UserPlus size={25} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold">Create User Account</h2>

                  <p className="text-xs text-slate-500 mt-1">
                    Add a new member to your workspace.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close modal"
                className="w-9 h-9 shrink-0 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="p-6 space-y-5">
              {/* MODAL ERROR */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600"
                >
                  <AlertCircle size={19} className="shrink-0" />

                  {error}
                </div>
              )}

              {/* FULL NAME */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-slate-700 mb-2"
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
                    placeholder="Enter full name"
                    required
                    disabled={saving}
                    autoComplete="off"
                    className={`${inputClass} !pl-12`}
                  />
                </div>
              </div>

              {/* EMAIL ADDRESS */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-700 mb-2"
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
                    disabled={saving}
                    autoComplete="off"
                    className={`${inputClass} !pl-12`}
                  />
                </div>
              </div>

              {/* INITIAL PASSWORD */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Initial Password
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
                    placeholder="Enter initial password"
                    required
                    disabled={saving}
                    autoComplete="new-password"
                    className={`${inputClass} !pl-12 !pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1F40]"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* ORGANIZATION SELECT */}
              {isSuperAdmin && (
                <div>
                  <label
                    htmlFor="organizationId"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Organization
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      Required
                    </span>
                  </label>

                  <div className="relative">
                    <Building2
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />

                    <select
                      id="organizationId"
                      name="organizationId"
                      value={formData.organizationId}
                      onChange={handleChange}
                      required
                      disabled={saving}
                      className={`${inputClass} !pl-12`}
                    >
                      <option value="">Select Organization</option>

                      {organizations.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.organizationName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* ROLE SELECT */}
              <div>
                <label
                  htmlFor="role"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Account Role
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    Required
                  </span>
                </label>

                <div className="relative">
                  <ShieldCheck
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />

                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                    disabled={saving}
                    className={`${inputClass} !pl-12`}
                  >
                    {isSuperAdmin && (
                      <option value="Organization Admin">
                        Organization Admin
                      </option>
                    )}

                    <option value="Knowledge Manager">Knowledge Manager</option>

                    <option value="Employee">Employee</option>
                  </select>
                </div>

                <p className="text-xs text-slate-400 mt-2">
                  Select the appropriate role for this user.
                </p>
              </div>

              {/* ACCOUNT INFORMATION */}
              <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl p-4">
                <Info size={19} className="text-blue-600 shrink-0 mt-0.5" />

                <div>
                  <h3 className="text-xs font-semibold text-blue-900">
                    Account Information
                  </h3>

                  <p className="text-xs text-blue-700 leading-relaxed mt-1">
                    The new user can log in using this email and initial
                    password. This form does not send an email invitation.
                  </p>
                </div>
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="flex flex-wrap items-center justify-end gap-3 bg-slate-50 border-t border-slate-200 px-6 py-4">
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="bg-white border border-slate-200 text-slate-600 rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 bg-[#0B1F40] text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-[#17345F] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <UserPlus size={18} />
                )}

                {saving ? "Creating..." : "Create User"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Users;