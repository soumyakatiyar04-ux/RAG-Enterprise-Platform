import { useEffect, useState } from "react";
import {
  Plus,
  BookOpen,
  Search,
  Trash2,
  X,
  FolderOpen,
  RefreshCw,
  Database,
  Layers,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  Building2,
  CalendarDays,
} from "lucide-react";

import api from "../services/api";

function KnowledgeBases() {
  const [knowledgeBases, setKnowledgeBases] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [organizationId, setOrganizationId] = useState("");

  // Messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const isSuperAdmin = user?.role === "Super Admin";

  // GET KNOWLEDGE BASES
  const getKnowledgeBases = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/knowledge");

      setKnowledgeBases(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to fetch knowledge bases",
      );
    } finally {
      setLoading(false);
    }
  };

  // GET ORGANIZATIONS
  const getOrganizations = async () => {
    try {
      const response = await api.get("/organization");

      setOrganizations(response.data);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load organizations");
    }
  };

  // LOAD DATA
  useEffect(() => {
    getKnowledgeBases();

    if (isSuperAdmin) {
      getOrganizations();
    }
  }, [isSuperAdmin]);

  // OPEN MODAL
  const openModal = () => {
    setName("");
    setDescription("");
    setOrganizationId("");
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setError("");
  };

  // CREATE KNOWLEDGE BASE
  const handleCreate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Please enter knowledge base name");
      return;
    }

    if (isSuperAdmin && !organizationId) {
      setError("Please select an organization");
      return;
    }

    try {
      setSaving(true);

      const response = await api.post("/knowledge", {
        name: name.trim(),
        description: description.trim(),
        organizationId,
      });

      setSuccess(
        response.data.message || "Knowledge Base Created Successfully",
      );

      setName("");
      setDescription("");
      setOrganizationId("");
      setShowModal(false);

      await getKnowledgeBases();
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to create knowledge base",
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE KNOWLEDGE BASE
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this knowledge base?",
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      const response = await api.delete(`/knowledge/${id}`);

      setSuccess(
        response.data.message || "Knowledge Base Deleted Successfully",
      );

      await getKnowledgeBases();
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to delete knowledge base",
      );
    }
  };

  // SEARCH KNOWLEDGE BASES
  const filteredKnowledgeBases = knowledgeBases.filter((item) =>
    (item.name || "").toLowerCase().includes(search.toLowerCase().trim()),
  );

  // STATISTICS
  const stats = [
    {
      title: "Total Knowledge Bases",
      value: knowledgeBases.length,
      description: "Knowledge spaces in your workspace",
      icon: BookOpen,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Matching Knowledge Bases",
      value: filteredKnowledgeBases.length,
      description: "Matching your current search",
      icon: FolderOpen,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  // COMMON INPUT STYLE
  const inputClass =
    "w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-colors";

  return (
    <div className="space-y-6 text-[#0B1F40]">
      {/* PAGE HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400 mb-2">
            Workspace / Knowledge Bases
          </p>

          <h1 className="text-3xl font-bold tracking-tight">Knowledge Bases</h1>

          <p className="text-sm text-slate-500 mt-2">
            Organize and manage your enterprise knowledge.
          </p>
        </div>

        <button
          onClick={openModal}
          className="flex items-center justify-center gap-2 bg-[#0B1F40] hover:bg-[#17345F] text-white px-5 py-3 rounded-lg text-sm font-medium shadow-sm transition-colors"
        >
          <Plus size={19} />
          Create Knowledge Base
        </button>
      </div>

      {/* WELCOME BANNER */}
      <section className="relative overflow-hidden bg-[#0B1F40] rounded-2xl p-6 sm:p-8">
        {/* Background Decoration */}
        <div className="absolute -top-20 -right-16 w-64 h-64 bg-white/5 rounded-full pointer-events-none" />

        <div className="absolute -bottom-32 right-24 w-64 h-64 bg-white/5 rounded-full pointer-events-none" />

        <div className="relative flex items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-blue-300">
              <Layers size={17} />

              <p className="text-xs font-semibold uppercase tracking-widest">
                Knowledge Workspace
              </p>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-4">
              Your knowledge, organized.
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed mt-3 max-w-xl">
              Build centralized knowledge spaces to organize enterprise
              documents and enable accurate, context-aware AI answers.
            </p>

            <button
              onClick={openModal}
              className="mt-5 inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-white/20 transition-colors"
            >
              <Plus size={17} />
              New Knowledge Base
            </button>
          </div>

          {/* Banner Icon */}
          <div className="hidden sm:flex w-28 h-28 lg:w-36 lg:h-36 shrink-0 rounded-3xl border border-white/10 bg-white/5 items-center justify-center">
            <div className="w-20 h-20 lg:w-24 lg:h-24 bg-white/10 border border-white/10 rounded-2xl flex items-center justify-center">
              <Database size={46} className="text-blue-200" />
            </div>
          </div>
        </div>
      </section>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div
          role="status"
          className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm"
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
      {error && !showModal && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm"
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

                  <h2 className="text-3xl font-bold tracking-tight mt-3">
                    {loading ? "—" : item.value}
                  </h2>

                  <p className="text-xs text-slate-400 mt-2">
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

      {/* KNOWLEDGE LIBRARY HEADER */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
              <FolderOpen size={23} />
            </div>

            <div>
              <h2 className="text-lg font-semibold">Knowledge Library</h2>

              <p className="text-xs text-slate-500 mt-1">
                Browse and manage your knowledge spaces.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              getKnowledgeBases();

              if (isSuperAdmin) {
                getOrganizations();
              }
            }}
            disabled={loading}
            title="Refresh knowledge bases"
            className="flex items-center justify-center gap-2 border border-slate-200 rounded-lg px-3 sm:px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />

            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* SEARCH INPUT */}
        <div className="relative mt-5">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search knowledge bases..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search knowledge bases"
            className="w-full border border-slate-200 bg-slate-50 rounded-lg pl-11 pr-11 py-3 text-sm outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-slate-500">
            {loading
              ? "Loading knowledge bases..."
              : `Showing ${filteredKnowledgeBases.length} of ${knowledgeBases.length} knowledge bases`}
          </p>

          <Layers size={17} className="text-slate-400" />
        </div>
      </section>

      {/* LOADING STATE */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center py-20">
          <LoaderCircle size={32} className="animate-spin text-blue-600" />

          <p className="text-sm text-slate-500 mt-4">
            Loading knowledge bases...
          </p>
        </div>
      ) : filteredKnowledgeBases.length === 0 ? (
        /* EMPTY STATE */
        <div className="bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center px-6 py-16">
          <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center">
            <BookOpen size={38} className="text-slate-400" />
          </div>

          <h3 className="text-lg font-semibold mt-5">
            No Knowledge Bases Found
          </h3>

          <p className="text-sm text-slate-500 mt-2 max-w-sm">
            {search
              ? "Try searching with a different knowledge base name."
              : "Create your first knowledge base to organize your enterprise documents."}
          </p>

          {search ? (
            <button
              onClick={() => setSearch("")}
              className="mt-5 border border-slate-200 rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-slate-50"
            >
              Clear Search
            </button>
          ) : (
            <button
              onClick={openModal}
              className="mt-5 flex items-center gap-2 bg-[#0B1F40] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#17345F]"
            >
              <Plus size={18} />
              Create Knowledge Base
            </button>
          )}
        </div>
      ) : (
        /* KNOWLEDGE BASE CARDS */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredKnowledgeBases.map((item) => (
            <div
              key={item._id}
              className="group flex flex-col bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all overflow-hidden"
            >
              {/* Card Content */}
              <div className="p-5 flex-1">
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-[#17345F] flex items-center justify-center">
                    <BookOpen size={27} />
                  </div>

                  <button
                    onClick={() => handleDelete(item._id)}
                    title="Delete Knowledge Base"
                    aria-label={`Delete ${item.name}`}
                    className="w-9 h-9 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                {/* Knowledge Base Name */}
                <h3
                  title={item.name}
                  className="text-lg font-semibold text-[#0B1F40] mt-5 break-words"
                >
                  {item.name}
                </h3>

                {/* Description */}
                <p className="text-sm text-slate-500 leading-relaxed mt-2 min-h-[60px] break-words">
                  {item.description || "No description available"}
                </p>

                {/* Organization */}
                {isSuperAdmin && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-4">
                    <Building2 size={15} className="shrink-0" />

                    <span className="truncate">
                      {item.organizationId?.organizationName ||
                        organizations.find(
                          (org) => org._id === item.organizationId,
                        )?.organizationName ||
                        "Organization not available"}
                    </span>
                  </div>
                )}

                {/* Created Date */}
                {item.createdAt && (
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-3">
                    <CalendarDays size={15} />

                    <span>
                      Created on{" "}
                      {new Date(item.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between gap-3 bg-slate-50 border-t border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Database size={15} />
                  Knowledge Base
                </div>

                <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-full px-2.5 py-1 text-xs font-medium">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  Available
                </span>
              </div>
            </div>
          ))}

          {/* CREATE NEW CARD */}
          {!search && (
            <button
              onClick={openModal}
              className="min-h-[240px] flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-300 bg-slate-50 rounded-2xl p-6 hover:bg-blue-50 hover:border-blue-400 transition-colors"
            >
              <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center">
                <Plus size={28} className="text-[#17345F]" />
              </div>

              <h3 className="text-sm font-semibold mt-4">
                Create Knowledge Base
              </h3>

              <p className="text-xs text-slate-500 mt-2 max-w-[200px] leading-relaxed">
                Add a new knowledge space for your enterprise documents.
              </p>
            </button>
          )}
        </div>
      )}

      {/* INFORMATION SECTION */}
      <div className="flex items-start gap-4 bg-white border border-slate-200 rounded-xl p-5">
        <div className="w-10 h-10 shrink-0 rounded-lg bg-blue-50 text-[#17345F] flex items-center justify-center">
          <AlertCircle size={21} />
        </div>

        <div>
          <h3 className="text-sm font-semibold">About Knowledge Bases</h3>

          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-2">
            Knowledge bases help organize related documents into dedicated
            spaces. Your AI assistant retrieves relevant information from
            authorized knowledge bases to generate contextual answers.
          </p>
        </div>
      </div>

      {/* CREATE KNOWLEDGE BASE MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Create knowledge base"
            className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between gap-4 p-6 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                  <BookOpen size={25} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold">
                    Create Knowledge Base
                  </h2>

                  <p className="text-xs text-slate-500 mt-1">
                    Add a new knowledge space.
                  </p>
                </div>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
                className="w-9 h-9 shrink-0 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL FORM */}
            <form onSubmit={handleCreate}>
              <div className="p-6 space-y-5">
                {/* MODAL ERROR */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600"
                  >
                    <AlertCircle size={18} className="shrink-0" />

                    {error}
                  </div>
                )}

                {/* ORGANIZATION SELECT */}
                {isSuperAdmin && (
                  <div>
                    <label
                      htmlFor="organizationId"
                      className="block text-sm font-medium text-slate-700 mb-2"
                    >
                      Organization
                      <span className="text-xs text-slate-400 ml-2">
                        Required
                      </span>
                    </label>

                    <select
                      id="organizationId"
                      required
                      disabled={saving}
                      value={organizationId}
                      onChange={(e) => setOrganizationId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select organization</option>

                      {organizations.map((org) => (
                        <option key={org._id} value={org._id}>
                          {org.organizationName}
                        </option>
                      ))}
                    </select>

                    <p className="text-xs text-slate-400 mt-2">
                      Choose the organization that owns this knowledge base.
                    </p>
                  </div>
                )}

                {/* KNOWLEDGE BASE NAME */}
                <div>
                  <label
                    htmlFor="knowledgeName"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Knowledge Base Name
                    <span className="text-xs text-slate-400 ml-2">
                      Required
                    </span>
                  </label>

                  <input
                    id="knowledgeName"
                    type="text"
                    placeholder="Example: HR Policies"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={saving}
                    className={inputClass}
                  />
                </div>

                {/* DESCRIPTION */}
                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Description
                    <span className="text-xs text-slate-400 ml-2">
                      Optional
                    </span>
                  </label>

                  <textarea
                    id="description"
                    rows={4}
                    placeholder="Describe what this knowledge base contains..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={saving}
                    className={`${inputClass} resize-none`}
                  />

                  <p className="text-xs text-slate-400 mt-2">
                    Add a short description to identify the purpose of this
                    knowledge base.
                  </p>
                </div>

                {/* INFORMATION */}
                <div className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <AlertCircle
                    size={18}
                    className="text-slate-400 shrink-0 mt-0.5"
                  />

                  <p className="text-xs text-slate-500 leading-relaxed">
                    After creating a knowledge base, you can upload and process
                    documents from the Documents page.
                  </p>
                </div>
              </div>

              {/* MODAL FOOTER */}
              <div className="flex flex-wrap items-center justify-end gap-3 bg-slate-50 border-t border-slate-200 px-6 py-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="bg-white border border-slate-200 rounded-lg px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 bg-[#0B1F40] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#17345F] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Plus size={18} />
                  )}

                  {saving ? "Creating..." : "Create Knowledge Base"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default KnowledgeBases;