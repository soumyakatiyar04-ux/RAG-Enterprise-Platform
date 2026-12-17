import { useState } from "react";

import {
  Search,
  FileText,
  BookOpen,
  LoaderCircle,
  SearchX,
  Sparkles,
  Database,
  X,
  AlertCircle,
  Layers,
  ArrowRight,
  Info,
} from "lucide-react";

import api from "../services/api";

const SearchPage = () => {
  const [question, setQuestion] = useState("");
  const [results, setResults] = useState([]);

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  // SEARCH DOCUMENTS
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!question.trim()) {
      setError("Please enter something to search");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSearched(true);
      setResults([]);

      const response = await api.post("/rag/search", {
        question: question.trim(),
      });

      setResults(response.data.results || []);
    } catch (error) {
      setResults([]);

      setError(
        error.response?.data?.message || "Search failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // CLEAR SEARCH
  const clearSearch = () => {
    setQuestion("");
    setResults([]);
    setSearched(false);
    setError("");
  };

  // FORMAT SIMILARITY SCORE
  const formatScore = (score) => {
    if (score === undefined || score === null) {
      return "N/A";
    }

    return (score * 100).toFixed(2) + "%";
  };

  // SEARCH SUGGESTIONS
  const suggestions = [
    "What is the company leave policy?",
    "Company guidelines",
    "Employee benefits",
    "Technical documentation",
  ];

  return (
    <div className="space-y-6 text-[#0B1F40]">
      {/* PAGE HEADER */}
      <div>
        <p className="text-xs text-slate-400 mb-2">
          Workspace / Search & Retrieval
        </p>

        <h1 className="text-3xl font-bold tracking-tight">
          Search & Retrieval
        </h1>

        <p className="text-sm text-slate-500 mt-2">
          Discover relevant information across your enterprise documents.
        </p>
      </div>

      {/* SEARCH BANNER */}
      <section className="relative overflow-hidden bg-[#0B1F40] rounded-2xl p-6 sm:p-8">
        {/* BACKGROUND DECORATION */}
        <div className="absolute -top-24 -right-20 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />

        <div className="absolute -bottom-40 right-24 w-80 h-80 rounded-full bg-blue-500/10 pointer-events-none" />

        <div className="relative">
          {/* BANNER HEADER */}
          <div className="flex items-center justify-between gap-5">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-blue-300">
                <Sparkles size={18} />

                <p className="text-xs font-semibold uppercase tracking-widest">
                  Intelligent Knowledge Search
                </p>
              </div>

              <h2 className="text-2xl sm:text-4xl font-bold text-white mt-4 tracking-tight">
                Find what matters.
              </h2>

              <p className="text-sm text-slate-300 leading-relaxed mt-3 max-w-xl">
                Search your enterprise knowledge using natural language and
                discover relevant information from your documents.
              </p>
            </div>

            {/* BANNER ICON */}
            <div className="hidden sm:flex w-28 h-28 shrink-0 rounded-3xl bg-white/5 border border-white/10 items-center justify-center">
              <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center">
                <Search size={40} className="text-blue-200" />
              </div>
            </div>
          </div>

          {/* SEARCH FORM */}
          <form onSubmit={handleSearch} className="mt-7">
            <div className="flex flex-col sm:flex-row gap-3 bg-white rounded-xl p-2 shadow-lg">
              {/* SEARCH INPUT */}
              <div className="relative flex-1 min-w-0">
                <Search
                  size={21}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />

                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a question or search keywords..."
                  disabled={loading}
                  aria-label="Search documents"
                  className="w-full bg-transparent rounded-lg pl-12 pr-12 py-3.5 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />

                {/* CLEAR SEARCH BUTTON */}
                {question && !loading && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear search"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X size={19} />
                  </button>
                )}
              </div>

              {/* SEARCH BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-6 py-3.5 text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <LoaderCircle size={19} className="animate-spin" />
                ) : (
                  <Search size={19} />
                )}

                {loading ? "Searching..." : "Search"}
              </button>
            </div>
          </form>

          {/* QUICK SEARCH SUGGESTIONS */}
          <div className="flex flex-wrap items-center gap-2 mt-5">
            <span className="text-xs text-slate-400 mr-1">Try searching:</span>

            {suggestions.map((item) => (
              <button
                key={item}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuestion(item);
                  setError("");
                  setResults([]);
                  setSearched(false);
                }}
                className="bg-white/5 border border-white/10 text-blue-100 rounded-lg px-3 py-2 text-xs hover:bg-white/10 transition-colors disabled:opacity-50"
              >
                {item}
              </button>
            ))}
          </div>

          {/* SEARCH INFORMATION */}
          <div className="flex items-center gap-2 text-slate-400 mt-5">
            <Database size={15} />

            <p className="text-xs">Powered by vector similarity search</p>
          </div>
        </div>
      </section>

      {/* ERROR MESSAGE */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600"
        >
          <AlertCircle size={20} className="shrink-0" />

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

      {/* INITIAL STATE */}
      {!searched && !loading && !error && (
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-12">
          <div className="max-w-lg mx-auto text-center">
            {/* INITIAL STATE ICON */}
            <div className="w-20 h-20 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto">
              <BookOpen size={36} className="text-[#17345F]" />
            </div>

            <h3 className="text-xl font-semibold mt-6">
              Search your knowledge base
            </h3>

            <p className="text-sm text-slate-500 leading-relaxed mt-3">
              Ask a question or enter keywords to find relevant information from
              your enterprise documents.
            </p>
          </div>

          {/* SEARCH FEATURES */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
              <div className="w-11 h-11 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                <Search size={22} />
              </div>

              <h4 className="text-sm font-semibold mt-4">Semantic Search</h4>

              <p className="text-xs text-slate-500 leading-relaxed mt-2">
                Find information based on the meaning of your question.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
              <div className="w-11 h-11 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center">
                <FileText size={22} />
              </div>

              <h4 className="text-sm font-semibold mt-4">Document Retrieval</h4>

              <p className="text-xs text-slate-500 leading-relaxed mt-2">
                Retrieve relevant content from your processed documents.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
              <div className="w-11 h-11 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                <Layers size={22} />
              </div>

              <h4 className="text-sm font-semibold mt-4">Similarity Scores</h4>

              <p className="text-xs text-slate-500 leading-relaxed mt-2">
                Compare retrieved document chunks using their similarity scores.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* LOADING STATE */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col items-center justify-center text-center py-20 px-6">
          <div className="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center">
            <LoaderCircle size={36} className="animate-spin text-blue-600" />
          </div>

          <h3 className="text-lg font-semibold mt-5">
            Searching your documents
          </h3>

          <p className="text-sm text-slate-500 mt-2">
            Finding relevant information from your knowledge base.
          </p>

          <div className="flex items-center gap-1.5 mt-5">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />

            <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:150ms]" />

            <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:300ms]" />
          </div>
        </div>
      )}

      {/* SEARCH RESULTS HEADER */}
      {searched && !loading && !error && (
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                <Layers size={24} />
              </div>

              <div>
                <h2 className="text-lg font-semibold">Search Results</h2>

                <p className="text-sm text-slate-500 mt-1">
                  <span className="font-semibold text-[#0B1F40]">
                    {results.length}
                  </span>{" "}
                  matching document chunks found
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 rounded-lg px-3 py-2 text-xs font-medium">
                <Database size={15} />
                Vector Search
              </span>

              <button
                onClick={clearSearch}
                className="inline-flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <X size={15} />
                Clear Results
              </button>
            </div>
          </div>
        </section>
      )}

      {/* EMPTY RESULTS */}
      {searched && !loading && !error && results.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col items-center justify-center text-center py-16 px-6">
          <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center">
            <SearchX size={38} className="text-slate-400" />
          </div>

          <h3 className="text-lg font-semibold mt-5">
            No matching information found
          </h3>

          <p className="text-sm text-slate-500 mt-3 max-w-sm">
            We couldn't find relevant document content. Try another question or
            different keywords.
          </p>

          <button
            onClick={clearSearch}
            className="mt-6 flex items-center gap-2 bg-[#0B1F40] text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-[#17345F]"
          >
            <Search size={17} />
            Start New Search
          </button>
        </div>
      )}

      {/* SEARCH RESULT CARDS */}
      {!loading && !error && results.length > 0 && (
        <div className="space-y-4">
          {results.map((item, index) => (
            <article
              key={item._id || index}
              className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-blue-200 hover:shadow-md transition-all overflow-hidden"
            >
              {/* RESULT HEADER */}
              <div className="p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                  {/* DOCUMENT INFORMATION */}
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                      <FileText size={25} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[#0B1F40] break-words">
                        {item.documentName || "Document"}
                      </h3>

                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-xs text-slate-500">
                          Result {index + 1}
                        </span>

                        <span className="w-1 h-1 rounded-full bg-slate-300" />

                        <span className="text-xs text-slate-500">
                          Chunk {item.chunkIndex ?? "-"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* SIMILARITY SCORE */}
                  <div className="w-full sm:w-36 shrink-0 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-slate-500">Similarity</p>

                      <span className="text-sm font-bold text-emerald-600">
                        {formatScore(item.score)}
                      </span>
                    </div>

                    {/* SIMILARITY PROGRESS BAR */}
                    {item.score !== undefined && item.score !== null && (
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-3">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{
                            width: `${Math.max(
                              0,
                              Math.min(100, item.score * 100),
                            )}%`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* RETRIEVED CONTENT */}
                <div className="mt-5">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen size={16} className="text-slate-400" />

                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Retrieved Content
                    </h4>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 border-l-4 border-l-blue-500 rounded-lg p-4 sm:p-5">
                    <p className="text-sm text-slate-700 leading-7 whitespace-pre-wrap break-words">
                      {item.content || "No document content available."}
                    </p>
                  </div>
                </div>
              </div>

              {/* RESULT FOOTER */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border-t border-slate-100 px-5 sm:px-6 py-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <BookOpen size={16} />

                  <span>Page: {item.pageNumber ?? "Not available"}</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Database size={15} />
                  Retrieved document content
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ABOUT SEARCH */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
            <Info size={23} />
          </div>

          <div className="flex-1">
            <h3 className="text-sm font-semibold">
              How intelligent search works
            </h3>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-2">
              Your search question is converted into a vector representation.
              The system compares it with stored document embeddings to retrieve
              relevant document chunks.
            </p>

            {/* SEARCH WORKFLOW */}
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-600">
                Search Query
              </span>

              <ArrowRight size={15} className="text-slate-400" />

              <span className="bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-600">
                Vector Embedding
              </span>

              <ArrowRight size={15} className="text-slate-400" />

              <span className="bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-600">
                Similarity Search
              </span>

              <ArrowRight size={15} className="text-slate-400" />

              <span className="bg-blue-50 border border-blue-100 rounded-md px-3 py-2 text-xs font-medium text-blue-700">
                Relevant Results
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SearchPage;