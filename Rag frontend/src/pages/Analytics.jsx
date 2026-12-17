import { useEffect, useState } from "react";

import {
  Building2,
  Users,
  Files,
  FileCheck,
  FileWarning,
  MessageSquare,
  Clock,
  Cpu,
  Wallet,
  RefreshCw,
  BarChart3,
  BookOpen,
  Inbox,
  Info,
} from "lucide-react";

import api from "../services/api";

// Common Statistics Card
function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${color}`}
      >
        <Icon size={22} />
      </div>

      <p className="text-sm font-medium text-slate-500">{title}</p>

      <h2 className="text-2xl font-bold text-[#0B1F40] mt-2 break-words">
        {value ?? "Not tracked"}
      </h2>
    </div>
  );
}

// Common Usage Chart
function UsageChart({ title, description, data, color }) {
  const max = Math.max(1, ...data.map((item) => item.queries));

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      {/* Chart Header */}
      <div className="flex items-center gap-3 p-5 border-b border-slate-100">
        <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#17345F] flex items-center justify-center">
          <BarChart3 size={21} />
        </div>

        <div>
          <h2 className="font-semibold text-[#0B1F40]">{title}</h2>

          <p className="text-xs text-slate-500 mt-1">{description}</p>
        </div>
      </div>

      {/* Chart Content */}
      <div className="p-5">
        {data.length === 0 ? (
          <div className="h-56 flex flex-col items-center justify-center">
            <Inbox size={32} className="text-slate-300" />

            <p className="text-sm text-slate-500 mt-3">
              No usage data available
            </p>
          </div>
        ) : (
          <div className="relative h-56">
            {/* Background Grid Lines */}
            <div className="absolute inset-x-0 top-0 bottom-8 flex flex-col justify-between pointer-events-none">
              {[1, 2, 3, 4, 5].map((line) => (
                <div
                  key={line}
                  className="border-t border-dashed border-slate-200"
                ></div>
              ))}
            </div>

            {/* Chart Bars */}
            <div className="relative flex items-end gap-2 sm:gap-4 h-full">
              {data.map((item) => (
                <div
                  key={item.name}
                  className="flex-1 min-w-0 h-full flex flex-col items-center justify-end"
                >
                  {/* Query Count */}
                  <span className="text-xs font-medium text-slate-600 mb-2">
                    {item.queries}
                  </span>

                  {/* Bar */}
                  <div
                    title={`${item.name}: ${item.queries} queries`}
                    className={`w-full max-w-12 rounded-t-md transition-all hover:opacity-80 ${color}`}
                    style={{
                      height: `${(item.queries / max) * 75}%`,
                    }}
                  ></div>

                  {/* Label */}
                  <span className="text-[10px] sm:text-xs text-slate-500 mt-3 text-center">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chart Legend */}
        <div className="flex items-center justify-center gap-2 mt-5">
          <div className={`w-3 h-3 rounded-sm ${color}`}></div>

          <p className="text-xs text-slate-500">AI Queries</p>
        </div>
      </div>
    </div>
  );
}

// Analytics Page
export default function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Get Analytics Data
  const load = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/analytics");

      setData(response.data);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Platform Statistics
  const platformStats = [
    {
      title: "Total Organizations",
      value: data?.totalOrganizations,
      icon: Building2,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Users",
      value: data?.totalUsers,
      icon: Users,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Total Documents",
      value: data?.totalDocuments,
      icon: Files,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      title: "Processed Documents",
      value: data?.processedDocuments,
      icon: FileCheck,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Total AI Queries",
      value: data?.totalQueries,
      icon: MessageSquare,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Failed Processing Jobs",
      value: data?.failedDocuments,
      icon: FileWarning,
      color: "bg-red-50 text-red-600",
    },
  ];

  // AI Performance Statistics
  const aiStats = [
    {
      title: "Average Response Time",
      value:
        data?.averageResponseTime == null
          ? null
          : `${data.averageResponseTime} ms`,
      icon: Clock,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      title: "Token Consumption",
      value: data?.tokenConsumption,
      icon: Cpu,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Estimated AI Cost (USD)",
      value:
        data?.estimatedCost == null
          ? null
          : `$${data.estimatedCost.toFixed(6)}`,
      icon: Wallet,
      color: "bg-green-50 text-green-600",
    },
  ];

  // Maximum Knowledge Base Queries
  const maxQueries = Math.max(
    1,
    ...(data?.knowledgeBaseUsage || []).map((item) => item.queries),
  );

  return (
    <div className="space-y-6 text-[#0B1F40]">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Analytics Dashboard
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Monitor platform usage, document processing and AI performance.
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

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600"
        >
          <FileWarning size={20} className="shrink-0" />

          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-xl py-20 flex flex-col items-center justify-center">
          <RefreshCw size={30} className="animate-spin text-blue-600" />

          <p className="text-sm text-slate-500 mt-4">
            Loading analytics data...
          </p>
        </div>
      )}

      {/* Analytics Content */}
      {!loading && data && (
        <>
          {/* Platform Overview */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-semibold">Platform Overview</h2>

              <p className="text-xs text-slate-500 mt-1">
                Overview of organizations, users and documents.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {platformStats.map((item) => (
                <StatCard
                  key={item.title}
                  title={item.title}
                  value={item.value}
                  icon={item.icon}
                  color={item.color}
                />
              ))}
            </div>
          </section>

          {/* AI Performance */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-semibold">AI Performance</h2>

              <p className="text-xs text-slate-500 mt-1">
                Monitor AI response time, token usage and estimated cost.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {aiStats.map((item) => (
                <StatCard
                  key={item.title}
                  title={item.title}
                  value={item.value}
                  icon={item.icon}
                  color={item.color}
                />
              ))}
            </div>
          </section>

          {/* Usage Analytics */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-semibold">Usage Analytics</h2>

              <p className="text-xs text-slate-500 mt-1">
                Track daily and monthly AI query activity.
              </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <UsageChart
                title="Daily AI Usage"
                description="AI queries over the last 7 days"
                data={data.dailyUsage || []}
                color="bg-blue-600"
              />

              <UsageChart
                title="Monthly AI Usage"
                description="AI queries over the last 6 months"
                data={data.monthlyUsage || []}
                color="bg-[#17345F]"
              />
            </div>
          </section>

          {/* Most Used Knowledge Bases */}
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            {/* Section Header */}
            <div className="flex items-center gap-3 p-5 border-b border-slate-200">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                <BookOpen size={22} />
              </div>

              <div>
                <h2 className="font-semibold">Most Used Knowledge Bases</h2>

                <p className="text-xs text-slate-500 mt-1">
                  Knowledge bases ranked by AI query usage.
                </p>
              </div>
            </div>

            {/* Knowledge Base List */}
            <div className="p-5">
              {(!data.knowledgeBaseUsage ||
                data.knowledgeBaseUsage.length === 0) && (
                <div className="flex flex-col items-center justify-center py-10">
                  <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                    <Inbox size={26} className="text-slate-400" />
                  </div>

                  <p className="text-sm font-medium text-slate-600 mt-3">
                    No knowledge base usage found
                  </p>

                  <p className="text-xs text-slate-400 mt-1">
                    Usage will appear after AI queries are recorded.
                  </p>
                </div>
              )}

              <div className="divide-y divide-slate-100">
                {(data.knowledgeBaseUsage || []).map((item, i) => (
                  <div key={i} className="flex items-center gap-4 py-5">
                    {/* Ranking Number */}
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-slate-100 flex items-center justify-center text-sm font-semibold text-slate-600">
                      {i + 1}
                    </div>

                    {/* Knowledge Base Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <p className="text-sm font-semibold text-[#0B1F40] break-words">
                          {item.name}
                        </p>

                        <span className="text-xs font-medium text-slate-500">
                          {item.queries} queries
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#17345F] rounded-full transition-all"
                          style={{
                            width: `${(item.queries / maxQueries) * 100}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Information Note */}
          <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl p-4">
            <Info size={19} className="text-blue-600 shrink-0 mt-0.5" />

            <div>
              <p className="text-sm font-medium text-blue-800">
                About Analytics Data
              </p>

              <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                AI generation metrics start after tracking is installed.
                Estimated cost and token consumption include recorded metadata
                only.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}