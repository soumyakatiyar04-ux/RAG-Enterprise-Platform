import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  Building2,
  BookOpen,
  FileText,
  Settings,
  RefreshCw,
  ArrowUpRight,
  Save,
  MessageSquare,
  FileWarning,
  ShieldCheck,
  Inbox,
} from "lucide-react";

import api from "../services/api";

// Common Data Table
function DataTable({ title, description, icon: Icon, columns, rows }) {
  return (
    <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      {/* Table Header */}
      <div className="flex items-center gap-3 p-5 border-b border-slate-200">
        <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center shrink-0">
          <Icon size={21} />
        </div>

        <div>
          <h2 className="font-semibold text-[#0B1F40]">{title}</h2>

          <p className="text-xs text-slate-500 mt-1">{description}</p>
        </div>

        <span className="ml-auto bg-slate-100 text-slate-600 text-xs font-medium px-3 py-1 rounded-full">
          {rows.length} Records
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                {row.map((value, j) => (
                  <td key={j} className="px-5 py-4 text-slate-600">
                    {value ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty State */}
        {rows.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center">
              <Inbox size={26} className="text-slate-400" />
            </div>

            <p className="text-sm font-medium text-slate-600 mt-3">
              No records found
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Records will appear here when available.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

// Common Status
function Status({ value }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
        value === "Success" || value === "Completed"
          ? "bg-green-50 text-green-700"
          : value === "Failed"
            ? "bg-red-50 text-red-600"
            : "bg-amber-50 text-amber-700"
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {value || "Unknown"}
    </span>
  );
}

// Admin Page
export default function Admin() {
  const [data, setData] = useState(null);
  const [settings, setSettings] = useState(null);
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  // Management Cards
  const managementCards = [
    {
      name: "Manage Users",
      description: "Manage user accounts and roles",
      path: "/users",
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      name: "Manage Organizations",
      description: "Manage enterprise organizations",
      path: "/organizations",
      icon: Building2,
      color: "bg-purple-50 text-purple-600",
    },
    {
      name: "Knowledge Bases",
      description: "Manage knowledge resources",
      path: "/knowledge-bases",
      icon: BookOpen,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      name: "Monitor Documents",
      description: "Track document processing",
      path: "/documents",
      icon: FileText,
      color: "bg-green-50 text-green-600",
    },
  ];

  // Get Admin Data
  const load = async () => {
    try {
      setLoading(true);
      setMessage("");
      setError(false);

      const response = await api.get("/admin");

      setData(response.data);
      setSettings(response.data.settings);
    } catch (error) {
      setError(true);

      setMessage(error.response?.data?.message || "Unable to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Save AI Settings
  const save = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError(false);

      const response = await api.put("/admin/settings", {
        model: settings.model,

        dailyLimit: Number(settings.dailyLimit),

        inputPrice:
          settings.inputPrice === "" || settings.inputPrice == null
            ? null
            : Number(settings.inputPrice),

        outputPrice:
          settings.outputPrice === "" || settings.outputPrice == null
            ? null
            : Number(settings.outputPrice),
      });

      setSettings(response.data.settings);

      setMessage(response.data.message || "Settings saved successfully");
    } catch (error) {
      setError(true);

      setMessage(error.response?.data?.message || "Unable to save settings");
    } finally {
      setSaving(false);
    }
  };

  // Date Format
  const date = (value) => {
    return value ? new Date(value).toLocaleString() : "—";
  };

  // Common Input Style
  const inputClass =
    "w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition";

  return (
    <div className="space-y-6 text-[#0B1F40]">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Admin Management
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage your enterprise resources and AI configuration.
          </p>
        </div>

        <button
          onClick={load}
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Resource Management */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Resource Management</h2>

          <p className="text-xs text-slate-500 mt-1">
            Quickly access and manage your workspace resources.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {managementCards.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className="group bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-blue-200 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-5">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-400 group-hover:text-blue-600 transition-colors"
                  />
                </div>

                <h3 className="text-sm font-semibold">{item.name}</h3>

                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {item.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Success and Error Message */}
      {message && (
        <div
          role="status"
          className={`border rounded-xl px-4 py-3 text-sm ${
            error
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-green-50 border-green-200 text-green-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-xl py-16 flex flex-col items-center justify-center">
          <RefreshCw size={28} className="animate-spin text-blue-600" />

          <p className="text-sm text-slate-500 mt-3">Loading admin data...</p>
        </div>
      )}

      {/* AI Settings */}
      {!loading && settings && (
        <form
          onSubmit={save}
          className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
        >
          {/* Settings Header */}
          <div className="flex items-center gap-3 p-5 border-b border-slate-200">
            <div className="w-11 h-11 bg-blue-50 text-[#17345F] rounded-xl flex items-center justify-center">
              <Settings size={22} />
            </div>

            <div>
              <h2 className="font-semibold">AI Model & Usage Limits</h2>

              <p className="text-xs text-slate-500 mt-1">
                Configure AI models, pricing and daily usage limits.
              </p>
            </div>
          </div>

          {/* Settings Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
            {/* AI Model */}
            <div>
              <label htmlFor="model" className="block text-sm font-medium mb-2">
                Gemini Model
              </label>

              <input
                id="model"
                type="text"
                required
                placeholder="Enter Gemini model"
                value={settings.model ?? ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    model: e.target.value,
                  })
                }
                className={inputClass}
              />

              <p className="text-xs text-slate-400 mt-2">
                Model used for generating AI responses.
              </p>
            </div>

            {/* Daily Limit */}
            <div>
              <label
                htmlFor="dailyLimit"
                className="block text-sm font-medium mb-2"
              >
                Daily Requests per User
              </label>

              <input
                id="dailyLimit"
                type="number"
                min={1}
                step={1}
                required
                placeholder="Enter daily limit"
                value={settings.dailyLimit ?? ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    dailyLimit: e.target.value,
                  })
                }
                className={inputClass}
              />

              <p className="text-xs text-slate-400 mt-2">
                Maximum AI requests allowed per user per day.
              </p>
            </div>

            {/* Input Price */}
            <div>
              <label
                htmlFor="inputPrice"
                className="block text-sm font-medium mb-2"
              >
                Input Token Price
              </label>

              <div className="relative">
                <span className="absolute left-4 top-3 text-sm text-slate-400">
                  $
                </span>

                <input
                  id="inputPrice"
                  type="number"
                  min={0}
                  step="any"
                  placeholder="0.00"
                  value={settings.inputPrice ?? ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      inputPrice: e.target.value,
                    })
                  }
                  className={`${inputClass} pl-8`}
                />
              </div>

              <p className="text-xs text-slate-400 mt-2">
                USD per million input tokens.
              </p>
            </div>

            {/* Output Price */}
            <div>
              <label
                htmlFor="outputPrice"
                className="block text-sm font-medium mb-2"
              >
                Output Token Price
              </label>

              <div className="relative">
                <span className="absolute left-4 top-3 text-sm text-slate-400">
                  $
                </span>

                <input
                  id="outputPrice"
                  type="number"
                  min={0}
                  step="any"
                  placeholder="0.00"
                  value={settings.outputPrice ?? ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      outputPrice: e.target.value,
                    })
                  }
                  className={`${inputClass} pl-8`}
                />
              </div>

              <p className="text-xs text-slate-400 mt-2">
                USD per million output tokens.
              </p>
            </div>
          </div>

          {/* Save Settings */}
          <div className="flex justify-end bg-slate-50 border-t border-slate-200 px-6 py-4">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 bg-[#0B1F40] text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-[#17345F] transition disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}

      {/* Monitoring Tables */}
      {!loading && data && (
        <>
          {/* Recent AI Queries */}
          <DataTable
            title="Recent AI Queries"
            description="Monitor AI requests, response time and token usage."
            icon={MessageSquare}
            columns={[
              "User ID",
              "Model",
              "Status",
              "Time (ms)",
              "Tokens",
              "Date",
            ]}
            rows={data.queries.map((q) => [
              q.userId,
              q.model,
              <Status value={q.status} />,
              q.responseTime,
              q.tokens,
              date(q.createdAt),
            ])}
          />

          {/* Failed Processing Jobs */}
          <DataTable
            title="Failed Processing Jobs"
            description="Monitor documents that failed during processing."
            icon={FileWarning}
            columns={["Document", "Status", "Created"]}
            rows={data.failedJobs.map((d) => [
              d.originalName,
              <Status value={d.processingStatus} />,
              date(d.createdAt),
            ])}
          />

          {/* Audit Logs */}
          <DataTable
            title="Audit Logs"
            description="Track administrative actions and system activity."
            icon={ShieldCheck}
            columns={["User ID", "Action", "HTTP Status", "Date"]}
            rows={data.auditLogs.map((a) => [
              a.userId,
              a.action,

              <span
                className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                  a.status >= 200 && a.status < 300
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {a.status}
              </span>,

              date(a.createdAt),
            ])}
          />
        </>
      )}
    </div>
  );
}