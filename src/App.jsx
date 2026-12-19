
import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Plus,
  MessageSquare,
  Trash2,
  Send,
  Sparkles,
  Menu,
  X,
  Github,
  Command,
  PanelLeftClose,
  Sun,
  Moon,
  Copy,
  Check,
  Zap
} from "lucide-react";

const STORAGE_KEY = "nexaai-chats-v1";
const THEME_KEY = "nexaai-theme";

const suggestions = [
  {
    icon: "💡",
    title: "Explain something",
    text: "Explain how artificial intelligence works in simple words."
  },
  {
    icon: "✍️",
    title: "Write something",
    text: "Help me write a professional introduction."
  },
  {
    icon: "💻",
    title: "Coding assistant",
    text: "Give me a beginner-friendly JavaScript project idea."
  },
  {
    icon: "📚",
    title: "Learn something",
    text: "Teach me an interesting science fact."
  }
];

function createChat() {
  return {
    id: crypto.randomUUID(),
    title: "New conversation",
    messages: [],
    updatedAt: Date.now()
  };
}

function loadChats() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [chats, setChats] = useState(loadChats);
  const [activeId, setActiveId] = useState(
    () => loadChats()[0]?.id || null
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || "dark"
  );
  const [copied, setCopied] = useState(null);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const activeChat = chats.find((chat) => chat.id === activeId);
  const messages = activeChat?.messages || [];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function updateChat(id, updater) {
    setChats((previous) =>
      previous.map((chat) =>
        chat.id === id
          ? { ...updater(chat), updatedAt: Date.now() }
          : chat
      )
    );
  }

  function newChat() {
    if (loading) return;

    const chat = createChat();
    setChats((previous) => [chat, ...previous]);
    setActiveId(chat.id);
    setInput("");
    setError("");
    setSidebarOpen(false);
    inputRef.current?.focus();
  }

  function deleteChat(id) {
    if (loading && id === activeId) return;

    const remaining = chats.filter((chat) => chat.id !== id);
    setChats(remaining);

    if (id === activeId) {
      setActiveId(remaining[0]?.id || null);
    }
  }

  async function sendMessage(text = input) {
    const content = text.trim();

    if (!content || loading) return;

    let chatId = activeId;

    if (!chatId || !chats.some((chat) => chat.id === chatId)) {
      const chat = createChat();
      chatId = chat.id;
      setChats((previous) => [chat, ...previous]);
      setActiveId(chat.id);
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content
    };

    const updatedMessages = [
      ...(chats.find((chat) => chat.id === chatId)?.messages || []),
      userMessage
    ];

    setInput("");
    setError("");
    setLoading(true);

    updateChat(chatId, (chat) => ({
      ...chat,
      title:
        chat.messages.length === 0
          ? content.slice(0, 36) + (content.length > 36 ? "..." : "")
          : chat.title,
      messages: updatedMessages
    }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: updatedMessages.map(({ role, content }) => ({
            role,
            content
          }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to contact NexaAI.");
      }

      const assistantMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.reply
      };

      updateChat(chatId, (chat) => ({
        ...chat,
        messages: [...chat.messages, assistantMessage]
      }));
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function copyMessage(id, content) {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    }).catch(() => {
      setError("Could not copy this message.");
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <div className={`app ${theme}`}>
      <aside
        className={`sidebar ${collapsed ? "collapsed" : ""} ${
          sidebarOpen ? "mobile-open" : ""
        }`}
      >
        <div className="brand">
          <div className="brand-icon">
            <Bot size={23} />
          </div>
          {!collapsed && (
            <div className="brand-text">
              <strong>NexaAI</strong>
              <span>YOUR INTELLIGENT SPACE</span>
            </div>
          )}
          <button
            className="icon-btn mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <button className="new-chat" onClick={newChat}>
          <Plus size={18} />
          {!collapsed && <span>New conversation</span>}
          {!collapsed && <Command size={14} className="command-icon" />}
        </button>

        {!collapsed && (
          <div className="history-section">
            <div className="section-label">YOUR HISTORY</div>

            {chats.length === 0 ? (
              <p className="empty-history">Your conversations will appear here.</p>
            ) : (
              <div className="history-list">
                {chats.map((chat) => (
                  <div
                    key={chat.id}
                    className={`history-item ${
                      chat.id === activeId ? "active" : ""
                    }`}
                  >
                    <button
                      className="history-select"
                      onClick={() => {
                        if (!loading) {
                          setActiveId(chat.id);
                          setSidebarOpen(false);
                          setError("");
                        }
                      }}
                    >
                      <MessageSquare size={16} />
                      <span>{chat.title}</span>
                    </button>

                    <button
                      className="delete-chat"
                      onClick={() => deleteChat(chat.id)}
                      aria-label="Delete conversation"
                      title="Delete conversation"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="sidebar-bottom">
          <button
            className="sidebar-link"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            {!collapsed && <span>Switch appearance</span>}
          </button>

          <a
            className="sidebar-link"
            href="https://github.com/"
            target="_blank"
            rel="noreferrer"
          >
            <Github size={17} />
            {!collapsed && <span>GitHub</span>}
          </a>

          <div className="profile">
            <div className="avatar">N</div>
            {!collapsed && (
              <div>
                <strong>NexaAI</strong>
                <span>Open-source assistant</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <button
              className="icon-btn desktop-collapse"
              onClick={() => setCollapsed(!collapsed)}
              aria-label="Toggle sidebar"
            >
              <PanelLeftClose size={19} />
            </button>

            <div className="topbar-title">
              <span>Workspace</span>
              <span className="breadcrumb">/</span>
              <strong>{activeChat?.title || "New conversation"}</strong>
            </div>
          </div>

          <div className="online-status">
            <span className="status-dot" />
            AI Workspace
          </div>
        </header>

        <section className="chat-area">
          {isEmpty ? (
            <div className="welcome">
              <div className="welcome-icon">
                <Sparkles size={28} />
              </div>

              <div className="welcome-label">
                <Zap size={13} /> YOUR AI ASSISTANT
              </div>

              <h1>
                Think bigger.
                <br />
                <span>Create smarter.</span>
              </h1>

              <p className="welcome-description">
                Welcome to NexaAI. Your personal space to explore ideas,
                solve problems and bring your imagination to life.
              </p>

              <div className="suggestions">
                {suggestions.map((item) => (
                  <button
                    key={item.title}
                    className="suggestion-card"
                    onClick={() => sendMessage(item.text)}
                    disabled={loading}
                  >
                    <span className="suggestion-icon">{item.icon}</span>
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`message ${
                    message.role === "user" ? "user-message" : "ai-message"
                  }`}
                >
                  <div className="message-avatar">
                    {message.role === "user" ? "U" : <Bot size={19} />}
                  </div>

                  <div className="message-content">
                    <div className="message-heading">
                      <strong>
                        {message.role === "user" ? "You" : "NexaAI"}
                      </strong>

                      {message.role === "assistant" && (
                        <button
                          className="copy-btn"
                          onClick={() =>
                            copyMessage(message.id, message.content)
                          }
                          aria-label="Copy response"
                        >
                          {copied === message.id ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      )}
                    </div>
                    <p>{message.content}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="message ai-message">
                  <div className="message-avatar">
                    <Bot size={19} />
                  </div>
                  <div className="message-content">
                    <strong>NexaAI</strong>
                    <div className="typing">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </section>

        <div className="composer-container">
          {error && (
            <div className="error-message" role="alert">
              {error}
              <button onClick={() => setError("")} aria-label="Dismiss error">
                <X size={15} />
              </button>
            </div>
          )}

          <form className="composer" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message NexaAI..."
              rows={1}
              maxLength={12000}
              disabled={loading}
            />

            <button
              className="send-btn"
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>

          <div className="composer-footer">
            <span> <Sparkles size={12} /> Powered by AI</span>
            <span>Enter to send · Shift + Enter for a new line</span>
          </div>
          <p className="disclaimer">
            NexaAI can make mistakes. Verify important information.
          </p>
        </div>
      </main>
    </div>
  );
}

