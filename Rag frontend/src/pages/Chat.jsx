import { useEffect, useRef, useState } from "react";

import {
  MessageSquare,
  Plus,
  Send,
  Bot,
  User,
  Trash2,
  BookOpen,
  ChevronDown,
  LoaderCircle,
  FileText,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  History,
} from "lucide-react";

import api from "../services/api";

const Chat = () => {
  const [conversations, setConversations] = useState([]);
  const [knowledgeBases, setKnowledgeBases] = useState([]);

  const [selectedConversation, setSelectedConversation] = useState(null);

  const [messages, setMessages] = useState([]);

  const [selectedKnowledgeBases, setSelectedKnowledgeBases] = useState([]);

  const [question, setQuestion] = useState("");

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [creating, setCreating] = useState(false);

  const [showKnowledgeBases, setShowKnowledgeBases] = useState(false);

  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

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

  // CREATE NEW CONVERSATION
  const createNewConversation = async () => {
    try {
      setCreating(true);
      setError("");

      const response = await api.post("/chat/conversation", {
        title: "New Conversation",
        knowledgeBaseIds: selectedKnowledgeBases,
      });

      const newConversation = response.data.conversation;

      setConversations((previous) => [newConversation, ...previous]);

      setSelectedConversation(newConversation);
      setMessages([]);
      setQuestion("");
      setShowKnowledgeBases(false);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to create conversation",
      );
    } finally {
      setCreating(false);
    }
  };

  // GET MESSAGES
  const openConversation = async (conversation) => {
    try {
      setLoading(true);
      setError("");
      setMessages([]);
      setShowKnowledgeBases(false);

      setSelectedConversation(conversation);

      setSelectedKnowledgeBases(conversation.knowledgeBaseIds || []);

      const response = await api.get(
        `/chat/conversation/${conversation._id}/messages`,
      );

      setMessages(response.data.messages);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load messages");
    } finally {
      setLoading(false);
    }
  };

  // INITIAL CHAT LOAD
  const initializeChat = async () => {
    try {
      setLoading(true);

      const response = await api.get("/chat/conversation");

      const conversationList = response.data.conversations || [];

      setConversations(conversationList);

      if (conversationList.length > 0) {
        await openConversation(conversationList[0]);
      } else {
        await createNewConversation();
      }
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load conversations");
    } finally {
      setLoading(false);
    }
  };

  // LOAD INITIAL DATA
  useEffect(() => {
    initializeChat();
    getKnowledgeBases();
  }, []);

  // SCROLL TO LATEST MESSAGE
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, sending]);

  // SELECT / UNSELECT KNOWLEDGE BASE
  const handleKnowledgeBaseChange = (id) => {
    setSelectedKnowledgeBases((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id);
      }

      return [...previous, id];
    });
  };

  // SAVE KNOWLEDGE BASES
  const saveKnowledgeBases = async () => {
    if (!selectedConversation) {
      setShowKnowledgeBases(false);
      return;
    }

    try {
      await api.put(
        `/chat/conversation/${selectedConversation._id}/knowledge-bases`,
        {
          knowledgeBaseIds: selectedKnowledgeBases,
        },
      );

      setShowKnowledgeBases(false);

      setConversations((previous) =>
        previous.map((item) =>
          item._id === selectedConversation._id
            ? {
                ...item,
                knowledgeBaseIds: selectedKnowledgeBases,
              }
            : item,
        ),
      );

      setSelectedConversation((previous) => ({
        ...previous,
        knowledgeBaseIds: selectedKnowledgeBases,
      }));
    } catch (error) {
      setError(
        error.response?.data?.message || "Knowledge bases update failed",
      );
    }
  };

  // SEND MESSAGE
  const sendMessage = async (e) => {
    e.preventDefault();

    if (
      !question.trim() ||
      !selectedConversation ||
      sending ||
      loading ||
      creating
    ) {
      return;
    }

    const currentQuestion = question.trim();

    try {
      setSending(true);
      setError("");
      setQuestion("");

      // Show User Message Immediately
      const temporaryMessage = {
        _id: Date.now().toString(),
        sender: "User",
        content: currentQuestion,
      };

      setMessages((previous) => [...previous, temporaryMessage]);

      const response = await api.post(
        `/chat/conversation/${selectedConversation._id}/message`,
        {
          question: currentQuestion,
        },
      );

      // Replace Temporary Message
      setMessages((previous) => [
        ...previous.filter((item) => item._id !== temporaryMessage._id),
        response.data.userMessage,
        response.data.aiMessage,
      ]);

      // Refresh Conversations
      const conversationResponse = await api.get("/chat/conversation");

      setConversations(conversationResponse.data.conversations);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to send message");

      // Reload Messages
      try {
        const response = await api.get(
          `/chat/conversation/${selectedConversation._id}/messages`,
        );

        setMessages(response.data.messages);
      } catch (reloadError) {
        console.log("Messages reload failed");
      }
    } finally {
      setSending(false);
    }
  };

  // DELETE CONVERSATION
  const deleteConversation = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this conversation?",
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/chat/conversation/${id}`);

      const updatedConversations = conversations.filter(
        (item) => item._id !== id,
      );

      setConversations(updatedConversations);

      if (selectedConversation?._id === id) {
        setSelectedConversation(null);
        setMessages([]);

        if (updatedConversations.length > 0) {
          openConversation(updatedConversations[0]);
        } else {
          createNewConversation();
        }
      }
    } catch (error) {
      setError(error.response?.data?.message || "Conversation delete failed");
    }
  };

  return (
    <div className="h-[calc(100vh-128px)] min-h-[500px] flex flex-col lg:flex-row bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* LEFT CONVERSATION SIDEBAR */}
      <aside className="w-full lg:w-72 shrink-0 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
        {/* Sidebar Header */}
        <div className="p-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-[#0B1F40] text-white flex items-center justify-center">
              <Bot size={24} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-[#0B1F40]">AI Assistant</h1>

              <p className="text-xs text-slate-500 mt-1">Knowledge Workspace</p>
            </div>
          </div>

          {/* New Chat Button */}
          <button
            onClick={createNewConversation}
            disabled={creating || sending || loading}
            className="w-full mt-5 flex items-center justify-center gap-2 bg-[#0B1F40] text-white py-3 rounded-xl text-sm font-medium hover:bg-[#17345F] transition-colors disabled:opacity-50"
          >
            {creating ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Plus size={19} />
            )}

            {creating ? "Creating..." : "New Chat"}
          </button>
        </div>

        {/* Conversation List */}
        <div className="flex-1 min-h-0 max-h-40 lg:max-h-none overflow-y-auto p-4">
          <div className="flex items-center gap-2 mb-4 px-2">
            <History size={15} className="text-slate-400" />

            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Recent Conversations
            </p>
          </div>

          {conversations.length === 0 ? (
            <div className="py-8 text-center">
              <MessageSquare size={28} className="mx-auto text-slate-300" />

              <p className="text-sm text-slate-500 mt-3">
                No conversations yet
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {conversations.map((item) => (
                <div
                  key={item._id}
                  className={`group flex items-center gap-2 px-3 py-3 rounded-xl border transition-colors ${
                    selectedConversation?._id === item._id
                      ? "bg-blue-50 border-blue-100"
                      : "border-transparent hover:bg-slate-100"
                  }`}
                >
                  {/* Open Conversation */}
                  <button
                    onClick={() => openConversation(item)}
                    disabled={sending || creating || loading}
                    className="flex-1 min-w-0 flex items-center gap-3 text-left disabled:opacity-60"
                  >
                    <MessageSquare
                      size={17}
                      className={`shrink-0 ${
                        selectedConversation?._id === item._id
                          ? "text-blue-600"
                          : "text-slate-400"
                      }`}
                    />

                    <span
                      className={`text-sm truncate ${
                        selectedConversation?._id === item._id
                          ? "font-semibold text-[#0B1F40]"
                          : "text-slate-600"
                      }`}
                    >
                      {item.title || "New Conversation"}
                    </span>
                  </button>

                  {/* Delete Conversation */}
                  <button
                    onClick={() => deleteConversation(item._id)}
                    disabled={sending || creating || loading}
                    title="Delete conversation"
                    aria-label="Delete conversation"
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="hidden lg:block p-4 border-t border-slate-200">
          <div className="bg-white border border-slate-200 rounded-xl p-3">
            <div className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-[#17345F]" />

              <p className="text-xs font-semibold text-[#0B1F40]">
                Enterprise Knowledge
              </p>
            </div>

            <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
              Access your organization's knowledge in one workspace.
            </p>
          </div>
        </div>
      </aside>

      {/* RIGHT CHAT AREA */}
      <main className="flex-1 min-w-0 min-h-0 flex flex-col">
        {/* CHAT HEADER */}
        <div className="min-h-20 px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:flex w-10 h-10 shrink-0 rounded-xl bg-blue-50 text-[#17345F] items-center justify-center">
              <Sparkles size={21} />
            </div>

            <div className="min-w-0">
              <h2 className="font-semibold text-[#0B1F40] truncate">
                {selectedConversation?.title || "New Chat"}
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Enterprise AI Assistant
              </p>
            </div>
          </div>

          {/* KNOWLEDGE BASE DROPDOWN */}
          <div className="relative">
            <button
              onClick={() => setShowKnowledgeBases(!showKnowledgeBases)}
              disabled={sending || loading || creating}
              aria-expanded={showKnowledgeBases}
              className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              <BookOpen size={17} className="text-[#17345F]" />
              Knowledge Bases
              <span className="bg-blue-50 text-blue-700 rounded-md px-2 py-0.5 text-xs">
                {selectedKnowledgeBases.length}
              </span>
              <ChevronDown
                size={15}
                className={`text-slate-400 transition-transform ${
                  showKnowledgeBases ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Content */}
            {showKnowledgeBases && (
              <div className="absolute right-0 top-full mt-3 z-30 w-64 sm:w-80 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
                <div className="p-4 border-b border-slate-100">
                  <h3 className="font-semibold text-sm text-[#0B1F40]">
                    Select Knowledge Bases
                  </h3>

                  <p className="text-xs text-slate-500 mt-1">
                    Choose the knowledge sources for this chat.
                  </p>
                </div>

                <div className="p-3">
                  {knowledgeBases.length === 0 ? (
                    <div className="text-center py-6">
                      <BookOpen size={26} className="mx-auto text-slate-300" />

                      <p className="text-xs text-slate-500 mt-2">
                        No knowledge bases available
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {knowledgeBases.map((item) => (
                        <label
                          key={item._id}
                          className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                            selectedKnowledgeBases.includes(item._id)
                              ? "bg-blue-50 border-blue-200"
                              : "border-slate-100 hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedKnowledgeBases.includes(item._id)}
                            onChange={() => handleKnowledgeBaseChange(item._id)}
                            className="w-4 h-4 accent-[#0B1F40]"
                          />

                          <BookOpen
                            size={16}
                            className="text-slate-400 shrink-0"
                          />

                          <span className="text-sm text-slate-700 break-words">
                            {item.name}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {/* Dropdown Footer */}
                <div className="p-3 border-t border-slate-100 bg-slate-50">
                  <p className="text-xs text-slate-500 mb-3">
                    {selectedKnowledgeBases.length} selected
                  </p>

                  <button
                    onClick={saveKnowledgeBases}
                    className="w-full bg-[#0B1F40] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#17345F] transition-colors"
                  >
                    Save Selection
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            className="mx-4 sm:mx-6 mt-4 flex items-center gap-3 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl"
          >
            <AlertCircle size={19} className="shrink-0" />

            {error}
          </div>
        )}

        {/* MESSAGES AREA */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-[#FCFDFE]">
          {/* Loading */}
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center">
              <LoaderCircle className="animate-spin text-blue-600" size={30} />

              <p className="text-sm text-slate-500 mt-3">
                Loading conversations...
              </p>
            </div>
          ) : !selectedConversation || messages.length === 0 ? (
            /* EMPTY CHAT / WELCOME SCREEN */
            <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto py-8">
              <div className="w-20 h-20 rounded-3xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-6">
                <Bot size={40} className="text-[#17345F]" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F40]">
                How can I help you today?
              </h2>

              <p className="text-sm text-slate-500 mt-3 leading-relaxed max-w-md">
                Ask questions, explore company documents, and find relevant
                information from your enterprise knowledge bases.
              </p>

              {selectedConversation ? (
                <>
                  <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-2 mt-5">
                    <BookOpen size={15} className="text-blue-600" />

                    <span className="text-xs text-slate-600">
                      {selectedKnowledgeBases.length} Knowledge Bases Selected
                    </span>
                  </div>

                  {/* Suggested Questions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 w-full">
                    {[
                      "Summarize the company documents",
                      "Explain the company policies",
                      "What are the employee benefits?",
                      "Find important information",
                    ].map((item) => (
                      <button
                        key={item}
                        onClick={() => setQuestion(item)}
                        className="flex items-center gap-3 text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                      >
                        <MessageSquare
                          size={18}
                          className="text-[#17345F] shrink-0"
                        />

                        <span className="text-xs font-medium text-slate-600">
                          {item}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <button
                  onClick={createNewConversation}
                  disabled={creating}
                  className="mt-6 flex items-center gap-2 bg-[#0B1F40] text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-[#17345F] disabled:opacity-50"
                >
                  <Plus size={18} />

                  {creating ? "Creating..." : "Start New Chat"}
                </button>
              )}
            </div>
          ) : (
            /* CHAT MESSAGES */
            <div className="max-w-4xl mx-auto space-y-8">
              {messages.map((item) => (
                <div
                  key={item._id}
                  className={`flex items-start gap-3 ${
                    item.sender === "User" ? "justify-end" : "justify-start"
                  }`}
                >
                  {/* AI Avatar */}
                  {item.sender === "AI" && (
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-50 border border-blue-100 text-[#17345F] flex items-center justify-center">
                      <Bot size={21} />
                    </div>
                  )}

                  {/* Message Content */}
                  <div
                    className={`min-w-0 ${
                      item.sender === "User" ? "max-w-[80%]" : "max-w-[88%]"
                    }`}
                  >
                    {/* Sender Name */}
                    <p
                      className={`text-xs font-semibold text-slate-500 mb-2 ${
                        item.sender === "User" ? "text-right" : "text-left"
                      }`}
                    >
                      {item.sender === "User" ? "You" : "Enterprise AI"}
                    </p>

                    {/* Message Bubble */}
                    <div
                      className={`rounded-2xl px-4 sm:px-5 py-3.5 ${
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
                        <div className="mt-5 pt-4 border-t border-slate-200">
                          <div className="flex items-center gap-2 mb-3">
                            <BookOpen size={15} className="text-[#17345F]" />

                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                              Referenced Sources
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {item.sources.map((source, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3"
                              >
                                <div className="w-9 h-9 shrink-0 bg-white border border-slate-200 rounded-lg flex items-center justify-center">
                                  <FileText
                                    size={18}
                                    className="text-blue-600"
                                  />
                                </div>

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
              ))}

              {/* AI THINKING */}
              {sending && (
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                    <Bot size={21} className="text-[#17345F]" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-2">
                      Enterprise AI
                    </p>

                    <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3">
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce"></span>

                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:150ms]"></span>

                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:300ms]"></span>
                      </div>

                      <p className="text-xs text-slate-500">
                        Generating response...
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* MESSAGE INPUT AREA */}
        <div className="bg-white border-t border-slate-200 px-4 sm:px-6 py-4">
          <div className="max-w-4xl mx-auto">
            <form
              onSubmit={sendMessage}
              className="bg-white border border-slate-300 rounded-2xl shadow-sm focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-50 transition"
            >
              {/* Textarea */}
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    sendMessage(e);
                  }
                }}
                placeholder={
                  selectedConversation
                    ? "Ask anything about your documents..."
                    : "Start a conversation..."
                }
                disabled={
                  !selectedConversation || sending || loading || creating
                }
                rows={2}
                className="block w-full resize-none bg-transparent px-4 pt-4 pb-2 text-sm text-slate-700 placeholder:text-slate-400 outline-none disabled:opacity-50"
              />

              {/* Input Footer */}
              <div className="flex items-center justify-between gap-3 px-3 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                    <BookOpen size={16} className="text-[#17345F]" />
                  </div>

                  <span className="text-xs text-slate-500">
                    {selectedKnowledgeBases.length} Knowledge Bases
                  </span>
                </div>

                {/* Send Button */}
                <button
                  type="submit"
                  title="Send message"
                  aria-label="Send message"
                  disabled={
                    !question.trim() ||
                    !selectedConversation ||
                    sending ||
                    loading ||
                    creating
                  }
                  className="w-10 h-10 shrink-0 rounded-xl bg-[#0B1F40] text-white flex items-center justify-center hover:bg-[#17345F] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {sending ? (
                    <LoaderCircle size={19} className="animate-spin" />
                  ) : (
                    <Send size={18} />
                  )}
                </button>
              </div>
            </form>

            {/* Input Information */}
            <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
              <p className="text-[11px] text-slate-400">
                AI responses are based on your selected knowledge bases.
              </p>

              <p className="hidden sm:block text-[11px] text-slate-400">
                Enter to send · Shift + Enter for new line
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Chat;