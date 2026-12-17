import { useEffect, useState } from "react";
import {
  UploadCloud,
  Upload,
  FileText,
  Files,
  Trash2,
  RefreshCw,
  Play,
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  LoaderCircle,
  X,
  Plus,
  FolderOpen,
} from "lucide-react";

import api from "../services/api";

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [knowledgeBases, setKnowledgeBases] = useState([]);

  const [file, setFile] = useState(null);
  const [knowledgeBaseId, setKnowledgeBaseId] = useState("");
  const [category, setCategory] = useState("General");

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const [showUpload, setShowUpload] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const categories = ["General", "HR", "Finance", "Technical", "Policies"];

  // GET DOCUMENTS
  const getDocuments = async () => {
    try {
      setLoading(true);

      const response = await api.get("/document");

      setDocuments(response.data);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load documents");
    } finally {
      setLoading(false);
    }
  };

  // GET KNOWLEDGE BASES
  const getKnowledgeBases = async () => {
    try {
      const response = await api.get("/knowledge");

      setKnowledgeBases(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to load knowledge bases",
      );
    }
  };

  useEffect(() => {
    getDocuments();
    getKnowledgeBases();
  }, []);

  // OPEN UPLOAD MODAL
  const openUploadModal = () => {
    setFile(null);
    setKnowledgeBaseId("");
    setCategory("General");
    setError("");
    setMessage("");
    setShowUpload(true);
  };

  // CLOSE UPLOAD MODAL
  const closeUploadModal = () => {
    if (uploading) return;

    setShowUpload(false);
    setFile(null);
    setError("");
  };

  // UPLOAD DOCUMENT
  const handleUpload = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!file || !knowledgeBaseId) {
      setError("Please select a file and Knowledge Base");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();

      formData.append("file", file);
      formData.append("knowledgeBaseId", knowledgeBaseId);
      formData.append("category", category);

      const response = await api.post("/document/upload", formData);

      setMessage(response.data.message || "Document uploaded successfully");

      setFile(null);
      setKnowledgeBaseId("");
      setCategory("General");
      setShowUpload(false);

      await getDocuments();
    } catch (error) {
      setError(error.response?.data?.message || "Document upload failed");
    } finally {
      setUploading(false);
    }
  };

  // PROCESS DOCUMENT
  const handleProcess = async (id) => {
    setMessage("");
    setError("");

    try {
      setProcessingId(id);

      // Extract text
      await api.post(`/rag/document/${id}/extract`);

      // Create chunks
      await api.post(`/rag/document/${id}/chunk`);

      // Generate embeddings
      await api.post(`/rag/document/${id}/embedding`);

      // Update document status
      await api.patch(`/document/${id}/status`, {
        processingStatus: "Completed",
      });

      setMessage("Document processed successfully");

      await getDocuments();
    } catch (error) {
      setError(error.response?.data?.message || "Document processing failed");

      await getDocuments();
    } finally {
      setProcessingId(null);
    }
  };

  // DELETE DOCUMENT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this document?",
    );

    if (!confirmDelete) return;

    setMessage("");
    setError("");

    try {
      const response = await api.delete(`/document/${id}`);

      setMessage(response.data.message || "Document deleted successfully");

      await getDocuments();
    } catch (error) {
      setError(error.response?.data?.message || "Document delete failed");
    }
  };

  // FORMAT FILE SIZE
  const formatFileSize = (size) => {
    if (!size) return "0 KB";

    if (size >= 1024 * 1024) {
      return (size / (1024 * 1024)).toFixed(2) + " MB";
    }

    return (size / 1024).toFixed(2) + " KB";
  };

  // DOCUMENT COUNTS
  const totalDocuments = documents.length;

  const completedDocuments = documents.filter(
    (item) => item.processingStatus === "Completed",
  ).length;

  const failedDocuments = documents.filter(
    (item) => item.processingStatus === "Failed",
  ).length;

  const pendingDocuments =
    totalDocuments - completedDocuments - failedDocuments;

  const completionPercentage =
    totalDocuments > 0
      ? Math.round((completedDocuments / totalDocuments) * 100)
      : 0;

  // STATISTICS CARDS
  const stats = [
    {
      title: "Total Documents",
      value: totalDocuments,
      description: "All uploaded documents",
      icon: Files,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Processed",
      value: completedDocuments,
      description: "Ready for AI retrieval",
      icon: CheckCircle,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Pending Processing",
      value: pendingDocuments,
      description: "Awaiting completion",
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Failed Documents",
      value: failedDocuments,
      description: "Requires attention",
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  // SEARCH AND FILTER
  const filteredDocuments = documents.filter((item) => {
    const matchesSearch = (item.originalName || "")
      .toLowerCase()
      .includes(search.toLowerCase().trim());

    const matchesCategory =
      categoryFilter === "All" || item.category === categoryFilter;

    const matchesStatus =
      statusFilter === "All" ||
      item.processingStatus === statusFilter ||
      (statusFilter === "Pending" &&
        item.processingStatus !== "Completed" &&
        item.processingStatus !== "Failed");

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setStatusFilter("All");
  };

  // STATUS COLORS
  const getStatusColor = (status) => {
    if (status === "Completed") {
      return "bg-emerald-50 text-emerald-700 border-emerald-100";
    }

    if (status === "Failed") {
      return "bg-red-50 text-red-700 border-red-100";
    }

    if (status === "Uploaded" || status === "Queued") {
      return "bg-amber-50 text-amber-700 border-amber-100";
    }

    return "bg-blue-50 text-blue-700 border-blue-100";
  };

  const inputClass =
    "w-full border border-slate-200 bg-white rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition";

  return (
    <div className="space-y-6 text-[#0B1F40]">
      {/* PAGE HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400 mb-2">Workspace / Documents</p>

          <h1 className="text-3xl font-bold tracking-tight">Documents</h1>

          <p className="text-sm text-slate-500 mt-2">
            Manage and process your enterprise knowledge documents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setError("");
              getDocuments();
              getKnowledgeBases();
            }}
            disabled={loading}
            title="Refresh documents"
            className="flex items-center justify-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={openUploadModal}
            className="flex items-center justify-center gap-2 bg-[#0B1F40] hover:bg-[#17345F] text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-colors"
          >
            <Plus size={19} />
            Upload Document
          </button>
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div
          role="status"
          className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 text-sm"
        >
          <CheckCircle size={20} className="shrink-0" />

          <p className="flex-1">{message}</p>

          <button
            onClick={() => setMessage("")}
            aria-label="Close success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && !showUpload && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm"
        >
          <AlertCircle size={20} className="shrink-0" />

          <p className="flex-1">{error}</p>

          <button onClick={() => setError("")} aria-label="Close error message">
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
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">
                  {item.title}
                </p>

                <div
                  className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${item.color}`}
                >
                  <Icon size={22} />
                </div>
              </div>

              <h2 className="text-3xl font-bold tracking-tight mt-4">
                {loading ? "—" : item.value}
              </h2>

              <p className="text-xs text-slate-400 mt-2">{item.description}</p>
            </div>
          );
        })}
      </div>

      {/* PROCESSING OVERVIEW */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-semibold">Processing Overview</h2>

            <p className="text-sm text-slate-500 mt-1">
              {loading
                ? "Loading processing overview..."
                : `${completedDocuments} of ${totalDocuments} documents ready for AI retrieval`}
            </p>
          </div>

          <h3 className="text-2xl font-bold text-emerald-600">
            {loading ? "—" : `${completionPercentage}%`}
          </h3>
        </div>

        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{
              width: `${loading ? 0 : completionPercentage}%`,
            }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-5 mt-4 text-xs text-slate-500">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full" />
            Completed
          </span>

          <span className="flex items-center gap-2">
            <span className="w-2 h-2 bg-slate-300 rounded-full" />
            Remaining
          </span>
        </div>
      </section>

      {/* DOCUMENT LIBRARY */}
      <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* TABLE HEADER */}
        <div className="p-5 sm:p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
              <FolderOpen size={23} />
            </div>

            <div>
              <h2 className="text-lg font-semibold">Document Library</h2>

              <p className="text-xs text-slate-500 mt-1">
                Browse and manage your uploaded documents.
              </p>
            </div>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="flex flex-col lg:flex-row gap-3 mt-6">
            {/* SEARCH */}
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search documents..."
                aria-label="Search documents"
                className="w-full border border-slate-200 rounded-lg pl-10 pr-10 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* CATEGORY FILTER */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="border border-slate-200 rounded-lg bg-white px-4 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-500"
            >
              <option value="All">All Categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {/* STATUS FILTER */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="border border-slate-200 rounded-lg bg-white px-4 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-500"
            >
              <option value="All">All Status</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Uploaded">Uploaded</option>
            </select>

            {(search || categoryFilter !== "All" || statusFilter !== "All") && (
              <button
                onClick={clearFilters}
                className="text-sm font-medium text-blue-600 px-3 py-2 hover:bg-blue-50 rounded-lg"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* LOADING STATE */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <LoaderCircle size={30} className="animate-spin text-blue-600" />

            <p className="text-sm text-slate-500 mt-3">Loading documents...</p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          /* EMPTY STATE */
          <div className="flex flex-col items-center justify-center text-center px-5 py-16">
            <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center">
              <FolderOpen size={38} className="text-slate-400" />
            </div>

            <h3 className="text-base font-semibold mt-5">No documents found</h3>

            <p className="text-sm text-slate-500 mt-2">
              {documents.length === 0
                ? "Upload your first document to build your knowledge base."
                : "Try changing your search or filters."}
            </p>

            {documents.length === 0 ? (
              <button
                onClick={openUploadModal}
                className="mt-5 flex items-center gap-2 bg-[#0B1F40] text-white px-5 py-2.5 rounded-lg text-sm font-medium"
              >
                <Plus size={18} />
                Upload Document
              </button>
            ) : (
              <button
                onClick={clearFilters}
                className="mt-5 border border-slate-200 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          /* DOCUMENT TABLE */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {[
                    "Document Name",
                    "Category",
                    "File Size",
                    "Status",
                    "Version",
                    "Actions",
                  ].map((item) => (
                    <th
                      key={item}
                      className={`px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 ${
                        item === "Actions" ? "text-right" : ""
                      }`}
                    >
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredDocuments.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    {/* DOCUMENT NAME */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-12 shrink-0 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                          <FileText size={23} className="text-[#17345F]" />
                        </div>

                        <div>
                          <p
                            title={item.originalName}
                            className="max-w-[250px] truncate font-semibold text-[#0B1F40]"
                          >
                            {item.originalName}
                          </p>

                          <p className="text-xs text-slate-400 mt-1">
                            {item.originalName?.split(".").pop().toUpperCase()}{" "}
                            Document
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* CATEGORY */}
                    <td className="px-5 py-4">
                      <span className="bg-slate-100 text-slate-600 rounded-md px-2.5 py-1.5 text-xs font-medium">
                        {item.category || "General"}
                      </span>
                    </td>

                    {/* FILE SIZE */}
                    <td className="px-5 py-4 text-slate-600">
                      {formatFileSize(item.fileSize)}
                    </td>

                    {/* PROCESSING STATUS */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-2 border rounded-full px-3 py-1.5 text-xs font-medium ${
                          processingId === item._id
                            ? "bg-blue-50 text-blue-700 border-blue-100"
                            : getStatusColor(item.processingStatus)
                        }`}
                      >
                        {processingId === item._id ? (
                          <LoaderCircle size={13} className="animate-spin" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        )}

                        {processingId === item._id
                          ? "Processing..."
                          : item.processingStatus}
                      </span>
                    </td>

                    {/* VERSION */}
                    <td className="px-5 py-4 text-slate-500">
                      v{item.version ?? "—"}
                    </td>

                    {/* ACTIONS */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleProcess(item._id)}
                          disabled={processingId !== null}
                          title="Process Document"
                          aria-label="Process document"
                          className="w-9 h-9 rounded-lg border border-blue-100 bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {processingId === item._id ? (
                            <LoaderCircle size={17} className="animate-spin" />
                          ) : (
                            <Play size={17} />
                          )}
                        </button>

                        <button
                          onClick={() => handleDelete(item._id)}
                          disabled={processingId === item._id}
                          title="Delete Document"
                          aria-label="Delete document"
                          className="w-9 h-9 rounded-lg border border-red-100 bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 disabled:opacity-40"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
          <p className="text-xs text-slate-500">
            {loading
              ? "Loading records..."
              : `Showing ${filteredDocuments.length} of ${documents.length} documents`}
          </p>

          <p className="text-xs text-slate-400">Enterprise Document Library</p>
        </div>
      </section>

      {/* UPLOAD DOCUMENT MODAL */}
      {showUpload && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUpload}
            role="dialog"
            aria-modal="true"
            aria-label="Upload document"
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between gap-4 p-6 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                  <UploadCloud size={25} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold">Upload Document</h2>

                  <p className="text-xs text-slate-500 mt-1">
                    Add a document to your knowledge base.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeUploadModal}
                disabled={uploading}
                aria-label="Close upload modal"
                className="w-9 h-9 shrink-0 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="p-6 space-y-5">
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-sm"
                >
                  <AlertCircle size={18} className="shrink-0" />

                  {error}
                </div>
              )}

              {/* KNOWLEDGE BASE */}
              <div>
                <label
                  htmlFor="knowledgeBase"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Knowledge Base
                  <span className="text-xs text-slate-400 ml-2">Required</span>
                </label>

                <select
                  id="knowledgeBase"
                  value={knowledgeBaseId}
                  onChange={(e) => setKnowledgeBaseId(e.target.value)}
                  required
                  disabled={uploading}
                  className={inputClass}
                >
                  <option value="">Select knowledge base</option>

                  {knowledgeBases.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* CATEGORY */}
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Document Category
                </label>

                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={uploading}
                  className={inputClass}
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* FILE INPUT */}
              <div>
                <label
                  htmlFor="documentFile"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Document File
                  <span className="text-xs text-slate-400 ml-2">Required</span>
                </label>

                <input
                  id="documentFile"
                  type="file"
                  accept=".pdf,.docx,.txt,.csv,.md"
                  disabled={uploading}
                  onChange={(e) => setFile(e.target.files[0] || null)}
                  className="sr-only"
                />

                {!file ? (
                  <label
                    htmlFor="documentFile"
                    className="flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-300 bg-slate-50 rounded-xl px-5 py-8 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                      <UploadCloud size={28} className="text-[#17345F]" />
                    </div>

                    <p className="text-sm font-semibold text-[#0B1F40] mt-4">
                      Click to browse files
                    </p>

                    <p className="text-xs text-slate-500 mt-2">
                      PDF, DOCX, TXT, CSV, MD
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      Maximum file size: 10 MB
                    </p>
                  </label>
                ) : (
                  <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <div className="w-12 h-12 shrink-0 rounded-lg bg-white flex items-center justify-center">
                      <FileText size={25} className="text-blue-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold break-words">
                        {file.name}
                      </p>

                      <p className="text-xs text-slate-500 mt-1">
                        {formatFileSize(file.size)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => {
                        setFile(null);

                        document.getElementById("documentFile").value = "";
                      }}
                      aria-label="Remove selected file"
                      className="w-8 h-8 shrink-0 rounded-lg bg-white text-slate-500 flex items-center justify-center hover:text-red-600"
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}
              </div>

              {/* INFORMATION */}
              <div className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3">
                <AlertCircle
                  size={18}
                  className="text-slate-400 shrink-0 mt-0.5"
                />

                <p className="text-xs text-slate-500 leading-relaxed">
                  After uploading, process your document to make its content
                  available for AI search and retrieval.
                </p>
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200 rounded-b-2xl">
              <button
                type="button"
                onClick={closeUploadModal}
                disabled={uploading}
                className="bg-white border border-slate-200 text-slate-600 rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={uploading || !file || !knowledgeBaseId}
                className="flex items-center justify-center gap-2 bg-[#0B1F40] text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-[#17345F] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Upload size={17} />
                )}

                {uploading ? "Uploading..." : "Upload Document"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Documents;