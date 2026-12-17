import { useEffect, useState } from "react";
import {
  Building2,
  Plus,
  RefreshCw,
  Pencil,
  X,
  UserRound,
  CalendarDays,
  Search,
  Layers,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  Save,
} from "lucide-react";

import api from "../services/api";

const emptyForm = {
  organizationName: "",
  adminName: "",
  adminEmail: "",
  adminPassword: "",
};

const Organizations = () => {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const isSuperAdmin = user?.role === "Super Admin";

  const isOrganizationAdmin = user?.role === "Organization Admin";

  const canCreate =
    isSuperAdmin || (user?.role === "Employee" && !user.organizationId);

  const canEdit = isSuperAdmin || isOrganizationAdmin;

  const [organizations, setOrganizations] = useState([]);
  const [formData, setFormData] = useState(emptyForm);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // GET ORGANIZATIONS
  const getOrganizations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/organization");

      setOrganizations(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setError(error.response?.data?.message || "Organizations load failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOrganizations();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // OPEN CREATE FORM
  const openCreateForm = () => {
    setFormData(emptyForm);
    setEditId(null);
    setShowPassword(false);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // OPEN EDIT FORM
  const openEditForm = (organization) => {
    setFormData({
      ...emptyForm,
      organizationName: organization.organizationName || "",
    });

    setEditId(organization._id);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setFormData(emptyForm);
    setEditId(null);
    setShowPassword(false);
    setError("");
  };

  // CREATE OR UPDATE ORGANIZATION
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.organizationName.trim()) {
      setError("Please enter organization name");
      return;
    }

    if (isSuperAdmin && !editId && !formData.adminName.trim()) {
      setError("Please enter administrator name");
      return;
    }

    setSaving(true);

    try {
      if (editId) {
        // Update organization
        await api.put(`/organization/${editId}`, {
          organizationName: formData.organizationName.trim(),
        });

        setSuccess("Organization updated successfully");
      } else {
        // Create organization
        const response = await api.post("/organization", {
          ...formData,
          organizationName: formData.organizationName.trim(),
          adminName: formData.adminName.trim(),
          adminEmail: formData.adminEmail.trim(),
        });

        // Employee becomes Organization Admin
        if (!isSuperAdmin) {
          localStorage.setItem("user", JSON.stringify(response.data.user));

          window.location.assign("/dashboard");

          return;
        }

        setSuccess("Organization created successfully");
      }

      closeForm();

      await getOrganizations();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to save organization");
    } finally {
      setSaving(false);
    }
  };

  // SEARCH ORGANIZATIONS
  const filteredOrganizations = organizations.filter((item) =>
    (item.organizationName || "")
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );

  // ORGANIZATION INITIALS
  const getInitials = (name) => {
    return (name || "Organization")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase();
  };

  // STATISTICS CARDS
  const stats = [
    {
      title: "Total Organizations",
      value: organizations.length,
      description: "Organization workspaces",
      icon: Building2,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Matching Organizations",
      value: filteredOrganizations.length,
      description: "Matching your current search",
      icon: Layers,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  // ORGANIZATION CARD COLORS
  const colors = [
    "bg-blue-50 text-blue-700 border-blue-100",
    "bg-purple-50 text-purple-700 border-purple-100",
    "bg-emerald-50 text-emerald-700 border-emerald-100",
    "bg-orange-50 text-orange-700 border-orange-100",
  ];

  // COMMON INPUT STYLE
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-colors disabled:opacity-60";

  return (
    <div className="space-y-6 text-[#0B1F40]">
      {/* PAGE HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400 mb-2">
            Workspace / Organizations
          </p>

          <h1 className="text-3xl font-bold tracking-tight">Organizations</h1>

          <p className="text-sm text-slate-500 mt-2">
            {isSuperAdmin
              ? "Manage all enterprise organization workspaces."
              : "Manage your organization workspace and details."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* REFRESH BUTTON */}
          <button
            onClick={getOrganizations}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          {/* CREATE BUTTON */}
          {canCreate && (
            <button
              onClick={openCreateForm}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#0B1F40] px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#17345F] transition-colors"
            >
              <Plus size={19} />
              Add Organization
            </button>
          )}
        </div>
      </div>

      {/* WELCOME BANNER */}
      <section className="relative overflow-hidden bg-[#0B1F40] rounded-2xl p-6 sm:p-8">
        {/* BACKGROUND DECORATION */}
        <div className="absolute -top-24 -right-20 w-72 h-72 bg-white/5 rounded-full pointer-events-none" />

        <div className="absolute -bottom-40 right-24 w-80 h-80 bg-blue-500/10 rounded-full pointer-events-none" />

        <div className="relative flex items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-blue-300">
              <Layers size={17} />

              <p className="text-xs font-semibold uppercase tracking-widest">
                Enterprise Management
              </p>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-4">
              {isSuperAdmin
                ? "Manage your workspaces."
                : "Your organization workspace."}
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed mt-3 max-w-xl">
              {isSuperAdmin
                ? "Organize your enterprise workspaces and manage organization administrators from one centralized platform."
                : "Manage your organization and organize your enterprise knowledge in a dedicated workspace."}
            </p>

            {canCreate && (
              <button
                onClick={openCreateForm}
                className="mt-5 inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-white/20 transition-colors"
              >
                <Plus size={17} />
                Create Organization
              </button>
            )}
          </div>

          {/* BANNER ICON */}
          <div className="hidden sm:flex w-28 h-28 lg:w-36 lg:h-36 shrink-0 rounded-3xl border border-white/10 bg-white/5 items-center justify-center">
            <div className="w-20 h-20 lg:w-24 lg:h-24 bg-white/10 border border-white/10 rounded-2xl flex items-center justify-center">
              <Building2 size={46} className="text-blue-200" />
            </div>
          </div>
        </div>
      </section>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          <CheckCircle size={20} className="shrink-0" />

          <p className="flex-1">{success}</p>

          <button
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && !showForm && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          <AlertCircle size={20} className="shrink-0" />

          <p className="flex-1">{error}</p>

          <button onClick={() => setError("")} aria-label="Close error message">
            <X size={18} />
          </button>
        </div>
      )}

      {/* STATISTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold tracking-tight">
                    {loading ? "—" : item.value}
                  </h2>

                  <p className="mt-2 text-xs text-slate-400">
                    {item.description}
                  </p>
                </div>

                <div
                  className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center ${item.color}`}
                >
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ORGANIZATION DIRECTORY */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
            <Building2 size={23} />
          </div>

          <div>
            <h2 className="text-lg font-semibold">Organization Directory</h2>

            <p className="text-xs text-slate-500 mt-1">
              Browse and manage organization workspaces.
            </p>
          </div>
        </div>

        {/* SEARCH INPUT */}
        <div className="relative mt-5">
          <Search
            size={19}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search organizations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search organizations"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-11 py-3 text-sm outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* RECORD COUNT */}
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-slate-500">
            {loading
              ? "Loading organizations..."
              : `Showing ${filteredOrganizations.length} of ${organizations.length} organizations`}
          </p>

          <Layers size={17} className="text-slate-400" />
        </div>
      </section>

      {/* LOADING STATE */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center py-20">
          <LoaderCircle size={32} className="animate-spin text-blue-600" />

          <p className="text-sm text-slate-500 mt-4">
            Loading organizations...
          </p>
        </div>
      ) : filteredOrganizations.length === 0 ? (
        /* EMPTY STATE */
        <div className="bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center px-6 py-16">
          <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center">
            <Building2 size={38} className="text-slate-400" />
          </div>

          <h3 className="text-lg font-semibold mt-5">No Organizations Found</h3>

          <p className="text-sm text-slate-500 mt-2 max-w-sm">
            {error
              ? "Unable to load organizations."
              : search
                ? "Try searching with a different organization name."
                : "Your organization workspaces will appear here."}
          </p>

          {search ? (
            <button
              onClick={() => setSearch("")}
              className="mt-5 rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium hover:bg-slate-50"
            >
              Clear Search
            </button>
          ) : (
            canCreate && (
              <button
                onClick={openCreateForm}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0B1F40] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#17345F]"
              >
                <Plus size={18} />
                Create Organization
              </button>
            )
          )}
        </div>
      ) : (
        /* ORGANIZATION CARDS */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredOrganizations.map((item, index) => (
            <div
              key={item._id}
              className="group flex flex-col bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all overflow-hidden"
            >
              {/* CARD BODY */}
              <div className="p-5 sm:p-6 flex-1">
                <div className="flex items-start justify-between gap-3">
                  {/* ORGANIZATION AVATAR */}
                  <div
                    className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-xl font-bold ${
                      colors[index % colors.length]
                    }`}
                  >
                    {getInitials(item.organizationName)}
                  </div>

                  {/* EDIT BUTTON */}
                  {canEdit && (
                    <button
                      onClick={() => openEditForm(item)}
                      title="Edit Organization"
                      aria-label={`Edit ${item.organizationName}`}
                      className="w-9 h-9 rounded-lg border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 flex items-center justify-center transition-colors"
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                </div>

                {/* ORGANIZATION NAME */}
                <h2 className="mt-5 text-lg font-semibold break-words">
                  {item.organizationName}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Organization workspace
                </p>

                {/* WORKSPACE TYPE */}
                <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                  <Building2 size={16} />

                  <span>Enterprise Organization</span>
                </div>

                {/* CREATED DATE */}
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={16} />

                  <span>
                    Created on{" "}
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("en-IN")
                      : "—"}
                  </span>
                </div>
              </div>

              {/* CARD FOOTER */}
              <div className="flex items-center justify-between gap-3 bg-slate-50 border-t border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Layers size={15} />
                  Workspace
                </div>

                {canEdit && (
                  <button
                    onClick={() => openEditForm(item)}
                    className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-800"
                  >
                    <Pencil size={14} />
                    Edit Details
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* CREATE NEW ORGANIZATION CARD */}
          {canCreate && !search && (
            <button
              onClick={openCreateForm}
              className="min-h-[250px] flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-300 bg-slate-50 rounded-2xl p-6 hover:bg-blue-50 hover:border-blue-400 transition-colors"
            >
              <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center">
                <Plus size={28} className="text-[#17345F]" />
              </div>

              <h3 className="text-sm font-semibold mt-4">Add Organization</h3>

              <p className="text-xs text-slate-500 mt-2 max-w-[220px] leading-relaxed">
                Create a new organization workspace for your enterprise
                knowledge.
              </p>
            </button>
          )}
        </div>
      )}

      {/* INFORMATION SECTION */}
      <div className="flex items-start gap-4 bg-white border border-slate-200 rounded-xl p-5">
        <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
          <ShieldCheck size={23} />
        </div>

        <div>
          <h3 className="text-sm font-semibold">Organization Management</h3>

          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-2">
            Each organization provides a dedicated workspace for managing users,
            knowledge bases and documents. Access is controlled according to
            assigned user roles.
          </p>
        </div>
      </div>

      {/* CREATE / EDIT ORGANIZATION MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            role="dialog"
            aria-modal="true"
            aria-label={editId ? "Edit organization" : "Create organization"}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                  {editId ? <Pencil size={24} /> : <Building2 size={25} />}
                </div>

                <div>
                  <h2 className="text-lg font-semibold">
                    {editId ? "Edit Organization" : "Create Organization"}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {editId
                      ? "Update your organization details."
                      : "Set up a new organization workspace."}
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
            <div className="space-y-5 p-6">
              {/* MODAL ERROR */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
                >
                  <AlertCircle size={18} className="shrink-0" />

                  {error}
                </div>
              )}

              {/* ORGANIZATION NAME */}
              <div>
                <label
                  htmlFor="organizationName"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Organization Name
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    Required
                  </span>
                </label>

                <input
                  id="organizationName"
                  type="text"
                  name="organizationName"
                  value={formData.organizationName}
                  onChange={handleChange}
                  placeholder="Example: Micro Technologies"
                  required
                  disabled={saving}
                  className={inputClass}
                />

                <p className="text-xs text-slate-400 mt-2">
                  Enter the name of your company or organization.
                </p>
              </div>

              {/* FIRST ORGANIZATION ADMIN */}
              {isSuperAdmin && !editId && (
                <div className="space-y-4 border-t border-slate-200 pt-5">
                  {/* ADMIN SECTION HEADER */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-blue-50 text-[#17345F] flex items-center justify-center">
                      <UserRound size={21} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold">
                        Organization Administrator
                      </h3>

                      <p className="text-xs text-slate-500 mt-1">
                        Create the first administrator account.
                      </p>
                    </div>
                  </div>

                  {/* ADMIN NAME */}
                  <div>
                    <label
                      htmlFor="adminName"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Full Name
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        Required
                      </span>
                    </label>

                    <input
                      id="adminName"
                      type="text"
                      name="adminName"
                      value={formData.adminName}
                      onChange={handleChange}
                      placeholder="Enter administrator name"
                      required
                      disabled={saving}
                      className={inputClass}
                    />
                  </div>

                  {/* ADMIN EMAIL */}
                  <div>
                    <label
                      htmlFor="adminEmail"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Email Address
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        Required
                      </span>
                    </label>

                    <input
                      id="adminEmail"
                      type="email"
                      name="adminEmail"
                      value={formData.adminEmail}
                      onChange={handleChange}
                      placeholder="admin@company.com"
                      required
                      disabled={saving}
                      className={inputClass}
                    />
                  </div>

                  {/* ADMIN PASSWORD */}
                  <div>
                    <label
                      htmlFor="adminPassword"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Initial Password
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        Required
                      </span>
                    </label>

                    <div className="relative">
                      <input
                        id="adminPassword"
                        type={showPassword ? "text" : "password"}
                        name="adminPassword"
                        value={formData.adminPassword}
                        onChange={handleChange}
                        placeholder="Enter initial password"
                        required
                        minLength={8}
                        disabled={saving}
                        autoComplete="new-password"
                        className={`${inputClass} pr-12`}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1F40]"
                      >
                        {showPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      Password must be at least 8 characters.
                    </p>
                  </div>
                </div>
              )}

              {/* INFORMATION */}
              {!editId && (
                <div className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <ShieldCheck
                    size={19}
                    className="text-slate-500 shrink-0 mt-0.5"
                  />

                  <p className="text-xs text-slate-500 leading-relaxed">
                    {isSuperAdmin
                      ? "The administrator will manage users, knowledge bases and documents within this organization."
                      : "After creating your organization, you will become its Organization Admin and can manage your workspace."}
                  </p>
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#0B1F40] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#17345F] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : editId ? (
                  <Save size={18} />
                ) : (
                  <Plus size={18} />
                )}

                {saving
                  ? "Saving..."
                  : editId
                    ? "Save Changes"
                    : "Create Organization"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Organizations;