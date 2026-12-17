import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  MessageSquare,
  MessagesSquare,
  Search,
  Trash2,
  Pencil,
  X,
  Eye,
  Clock,
  RefreshCw,
  LoaderCircle,
  Plus,
  Bot,
  User,
  FileText,
  AlertCircle,
  History,
} from "lucide-react";

import api from "../services/api";

const ChatHistory = () => {
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedConversation, setSelectedConversation] = useState(null);

  const [showMessages, setShowMessages] = useState(false);
  const [showRename, setShowRename] = useState(false);

  const [newTitle, setNewTitle] = useState("");

  const [loading, setLoading] = useState(true);
  const [messageLoading, setMessageLoading] = useState(false);
  const [renaming, setRenaming] = useState(false);

  const [error, setError] = useState("");

  // GET ALL CONVERSATIONS
  const getConversations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/chat/conversation");

      setConversations(response.data.conversations || []);
    } catch (error) {
      setError(error.response?.data?.message || "Conversations load failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getConversations();
  }, []);

  // VIEW CONVERSATION MESSAGES
  const handleView = async (conversation) => {
    try {
      setSelectedConversation(conversation);
      setMessages([]);
      setMessageLoading(true);
      setShowMessages(true);
      setError("");

      const response = await api.get(
        `/chat/conversation/${conversation._id}/messages`,
      );

      setMessages(response.data.messages || []);
    } catch (error) {
      setError(error.response?.data?.message || "Messages load failed");
    } finally {
      setMessageLoading(false);
    }
  };

  // OPEN RENAME MODAL
  const openRenameModal = (conversation) => {
    setSelectedConversation(conversation);
    setNewTitle(conversation.title || "");
    setError("");
    setShowRename(true);
  };

  // RENAME CONVERSATION
  const handleRename = async (e) => {
    e.preventDefault();

    if (!newTitle.trim() || renaming) {
      return;
    }

    try {
      setRenaming(true);
      setError("");

      const response = await api.put(
        `/chat/conversation/${selectedConversation._id}`,
        {
          title: newTitle.trim(),
        },
      );

      const updatedConversation = response.data.conversation;

      setConversations((previous) =>
        previous.map((item) =>
          item._id === updatedConversation._id ? updatedConversation : item,
        ),
      );

      setSelectedConversation(updatedConversation);
      setShowRename(false);
      setNewTitle("");
    } catch (error) {
      setError(error.response?.data?.message || "Rename failed");
    } finally {
      setRenaming(false);
    }
  };

  // DELETE CONVERSATION
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this conversation?",
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await api.delete(`/chat/conversation/${id}`);

      setConversations((previous) =>
        previous.filter((item) => item._id !== id),
      );

      if (selectedConversation?._id === id) {
        setSelectedConversation(null);
        setMessages([]);
        setShowMessages(false);
      }
    } catch (error) {
      setError(error.response?.data?.message || "Delete failed");
    }
  };

  // SEARCH CONVERSATIONS
  const filteredConversations = conversations.filter((item) =>
    (item.title || "New Conversation")
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );

  // TOTAL MESSAGES
  const totalMessages = conversations.reduce(
    (total, item) => total + (item.messageCount || 0),
    0,
  );

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6 text-[#0B1F40]">
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Chat History</h1>

          <p className="text-sm text-slate-500 mt-1">
            View and manage your previous AI conversations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={getConversations}
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={() => navigate("/chat")}
            className="flex items-center justify-center gap-2 bg-[#0B1F40] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#17345F] transition-colors"
          >
            <Plus size={18} />
            New Chat
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && !showMessages && !showRename && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm"
        >
          <AlertCircle size={19} className="shrink-0" />

          <p className="flex-1">{error}</p>

          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={18} />
          </button>
        </div>
      )}

      {/* STATISTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Total Conversations */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Conversations
              </p>

              <h2 className="text-3xl font-bold mt-3">
                {loading ? "—" : conversations.length}
              </h2>

              <p className="text-xs text-slate-400 mt-2">
                Your saved AI chat sessions
              </p>
            </div>

            <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <MessageSquare size={24} />
            </div>
          </div>
        </div>

        {/* Total Messages */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Messages
              </p>

              <h2 className="text-3xl font-bold mt-3">
                {loading
                  ? "—"
                  : conversations.some((item) => item.messageCount == null)
                    ? "—"
                    : totalMessages}
              </h2>

              <p className="text-xs text-slate-400 mt-2">
                Based on available conversation data
              </p>
            </div>

            <div className="w-12 h-12 shrink-0 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <MessagesSquare size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* CONVERSATION TABLE */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {/* Table Header */}
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
              <History size={22} />
            </div>

            <div>
              <h2 className="font-semibold">All Conversations</h2>

              <p className="text-xs text-slate-500 mt-1">
                Browse and manage your chat sessions.
              </p>
            </div>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              aria-label="Search conversations"
              className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-10 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <LoaderCircle size={30} className="animate-spin text-blue-600" />

            <p className="text-sm text-slate-500 mt-3">
              Loading conversations...
            </p>
          </div>
        ) : filteredConversations.length === 0 ? (
          /* EMPTY STATE */
          <div className="flex flex-col items-center justify-center py-16 px-5 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <MessageSquare size={30} className="text-slate-400" />
            </div>

            <h3 className="font-semibold text-slate-700 mt-4">
              No conversations found
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              {search
                ? "Try searching with a different conversation title."
                : "Start a conversation with your AI assistant."}
            </p>

            {search ? (
              <button
                onClick={() => setSearch("")}
                className="mt-5 border border-slate-200 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50"
              >
                Clear Search
              </button>
            ) : (
              <button
                onClick={() => navigate("/chat")}
                className="mt-5 flex items-center gap-2 bg-[#0B1F40] text-white px-4 py-2.5 rounded-lg text-sm font-medium"
              >
                <Plus size={17} />
                Start Chat
              </button>
            )}
          </div>
        ) : (
          /* TABLE CONTENT */
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Conversation
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Created Date
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Last Updated
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredConversations.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    {/* Conversation Title */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                          <MessageSquare size={19} />
                        </div>

                        <div className="min-w-0">
                          <p
                            title={item.title}
                            className="font-semibold text-[#0B1F40] max-w-[240px] truncate"
                          >
                            {item.title || "New Conversation"}
                          </p>

                          <p className="text-xs text-slate-400 mt-1">
                            AI Conversation
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Created Date */}
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(item.createdAt)}
                    </td>

                    {/* Last Updated */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Clock size={15} className="text-slate-400" />

                        {formatDate(item.updatedAt)}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* View */}
                        <button
                          onClick={() => handleView(item)}
                          title="View Messages"
                          aria-label="View messages"
                          className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors"
                        >
                          <Eye size={17} />
                        </button>

                        {/* Rename */}
                        <button
                          onClick={() => openRenameModal(item)}
                          title="Rename Conversation"
                          aria-label="Rename conversation"
                          className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 transition-colors"
                        >
                          <Pencil size={16} />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(item._id)}
                          title="Delete Conversation"
                          aria-label="Delete conversation"
                          className="w-9 h-9 rounded-lg bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors"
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

        {/* Table Footer */}
        <div className="px-5 py-4 border-t border-slate-200 bg-slate-50">
          <p className="text-xs text-slate-500">
            {loading
              ? "Loading records..."
              : `Showing ${filteredConversations.length} of ${conversations.length} conversations`}
          </p>
        </div>
      </section>

      {/* VIEW MESSAGES MODAL */}
      {showMessages && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Conversation messages"
            className="bg-white w-full max-w-3xl max-h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 p-5 border-b border-slate-200">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                  <MessageSquare size={22} />
                </div>

                <div className="min-w-0">
                  <h2 className="font-semibold truncate">
                    {selectedConversation?.title || "Conversation"}
                  </h2>

                  <p className="text-xs text-slate-500 mt-1">
                    Conversation Messages
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowMessages(false);
                  setError("");
                }}
                aria-label="Close messages"
                className="w-9 h-9 shrink-0 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages Content */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-slate-50 space-y-6">
              {error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-600">
                  {error}
                </div>
              ) : messageLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <LoaderCircle
                    size={28}
                    className="animate-spin text-blue-600"
                  />

                  <p className="text-sm text-slate-500 mt-3">
                    Loading messages...
                  </p>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-16">
                  <MessageSquare size={36} className="mx-auto text-slate-300" />

                  <p className="text-sm text-slate-500 mt-3">
                    No messages in this conversation.
                  </p>
                </div>
              ) : (
                messages.map((item) => (
                  <div
                    key={item._id}
                    className={`flex items-start gap-3 ${
                      item.sender === "User" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {/* AI Avatar */}
                    {item.sender === "AI" && (
                      <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-100 text-[#17345F] flex items-center justify-center">
                        <Bot size={20} />
                      </div>
                    )}

                    {/* Message */}
                    <div className="max-w-[85%] min-w-0">
                      <p
                        className={`text-xs font-semibold text-slate-500 mb-2 ${
                          item.sender === "User" ? "text-right" : "text-left"
                        }`}
                      >
                        {item.sender === "User" ? "You" : "Enterprise AI"}
                      </p>

                      <div
                        className={`rounded-2xl px-4 py-3 ${
                          item.sender === "User"
                            ? "bg-[#0B1F40] text-white rounded-tr-sm"
                            : "bg-white border border-slate-200 text-slate-700 rounded-tl-sm shadow-sm"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words leading-7">
                          {item.content}
                        </p>

                        {/* AI SOURCES */}
                        {item.sender === "AI" && item.sources?.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-slate-200">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
                              Referenced Sources
                            </p>

                            <div className="space-y-2">
                              {item.sources.map((source, index) => (
                                <div
                                  key={index}
                                  className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3"
                                >
                                  <FileText
                                    size={19}
                                    className="text-blue-600 shrink-0"
                                  />

                                  <div className="min-w-0">
                                    <p className="text-xs font-medium text-[#0B1F40] break-words">
                                      {source.documentName}
                                    </p>

                                    <p className="text-[11px] text-slate-500 mt-1">
                                      {source.pageNumber
                                        ? `Page ${source.pageNumber}`
                                        : "Reference document"}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* User Avatar */}
                    {item.sender === "User" && (
                      <div className="w-9 h-9 shrink-0 rounded-xl bg-slate-200 text-slate-600 flex items-center justify-center">
                        <User size={19} />
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between gap-3 p-4 border-t border-slate-200">
              <p className="text-xs text-slate-500">
                {messageLoading || error
                  ? "Conversation history"
                  : `${messages.length} Messages`}
              </p>

              <button
                onClick={() => {
                  setShowMessages(false);
                  setError("");
                }}
                className="bg-white border border-slate-200 px-5 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RENAME CONVERSATION MODAL */}
      {showRename && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleRename}
            role="dialog"
            aria-modal="true"
            aria-label="Rename conversation"
            className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 p-5 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-[#17345F] flex items-center justify-center">
                  <Pencil size={21} />
                </div>

                <div>
                  <h2 className="font-semibold">Rename Conversation</h2>

                  <p className="text-xs text-slate-500 mt-1">
                    Update your conversation title.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={renaming}
                onClick={() => {
                  setShowRename(false);
                  setError("");
                }}
                aria-label="Close rename modal"
                className="w-8 h-8 shrink-0 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200"
              >
                <X size={19} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600 mb-4">
                  {error}
                </div>
              )}

              <label
                htmlFor="conversationTitle"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Conversation Title
                <span className="text-xs text-slate-400 ml-2">Required</span>
              </label>

              <input
                id="conversationTitle"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Enter conversation title"
                required
                autoFocus
                disabled={renaming}
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
              />

              <p className="text-xs text-slate-400 mt-2">
                Choose a title that helps you identify this chat.
              </p>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200">
              <button
                type="button"
                disabled={renaming}
                onClick={() => {
                  setShowRename(false);
                  setError("");
                }}
                className="bg-white border border-slate-200 px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={renaming || !newTitle.trim()}
                className="flex items-center justify-center gap-2 bg-[#0B1F40] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#17345F] disabled:opacity-50"
              >
                {renaming && (
                  <LoaderCircle size={17} className="animate-spin" />
                )}

                {renaming ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatHistory;