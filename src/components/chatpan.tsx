"use client";
/* eslint-disable @next/next/no-img-element */
import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type FormEvent,
} from "react";
import {
  Sparkles,
  Plus,
  Search,
  PanelLeft,
  MessageSquare,
  Image as ImageIcon,
  FolderOpen,
  LayoutDashboard,
  Settings,
  ArrowUp,
  Paperclip,
  ChevronDown,
  Check,
  Copy,
  RotateCcw,
  Square,
  X,
  LogOut,
  Pin,
  Trash2,
  Pencil,
  Download,
  Menu,
  Sun,
  Moon,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  Brain,
  Lightbulb,
  GraduationCap,
  CodeXml,
  CircleHelp,
  RefreshCw,
  ArrowUpRight,
  Eye,
  EyeOff,
  FolderPlus,
  MessageSquarePlus,
  ArrowDown,
  LockKeyhole,
  FileText,
  ChevronRight,
  UserRound,
  Orbit as OrbitIcon,
  Pause,
  Play,
} from "lucide-react";
import { Mark, Orbit } from "./orbit";
import { StarField, useStarEffects } from "./star-field";
import { pipName, pipPreferences } from "@/lib/pip-persona";
import { guestTurns } from "@/lib/guest-chat";
import { MessageContent } from "./message-content";
import { DocumentCards, ExportButton } from "./documents";
import {
  answerBody,
  requestedFormats,
  type DocumentLink,
} from "@/lib/documents/formats";
import { wantsImage, type ChatTask } from "@/lib/image-intent";
import { Dialog } from "./ui/dialog";
import { useProviderModels } from "./use-provider-models";
type AdminStats = {
  users: number;
  conversations: number;
  requests: number;
  usage: { model: string; success: boolean; _count: number }[];
  models: { id: string }[] | null;
};
type Account = {
  id: string;
  name: string;
  email: string;
  role: string;
  verified: boolean;
  settings: { systemPrompt: string };
};
type Conversation = {
  id: string;
  title: string;
  pinned: boolean;
  folderId: string | null;
  updatedAt: string;
};
type Attachment = { id: string; name: string; mime: string };
type Message = {
  id: string;
  role: string;
  content: string;
  attachmentIds: string[];
  documents?: DocumentLink[];
  preparing?: boolean;
  createdAt: string;
};
type Folder = { id: string; name: string };
type Generated = { id: string; prompt: string };
async function api(path: string, method = "GET", data?: unknown) {
  const res = await fetch("/api/" + path, {
    method,
    headers: data ? { "Content-Type": "application/json" } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await res.json().catch(() => {
    throw new Error("Máy chủ không trả về dữ liệu hợp lệ. Hãy thử lại.");
  });
  if (!res.ok) throw new Error(result.error || "Yêu cầu thất bại.");
  return result;
}
export default function ChatPan() {
  const { playing: effects, toggle: toggleEffects } = useStarEffects();
  const [tone, setTone] = useState("gold");
  const [detailed, setDetailed] = useState(false);
  const [help, setHelp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [editing, setEditing] = useState<Conversation | "folder" | null>(null);
  const [matches, setMatches] = useState<Conversation[] | null>(null);
  const [showJump, setShowJump] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const openSequence = useRef(0);
  const [account, setAccount] = useState<Account | null>(null),
    [loading, setLoading] = useState(true),
    [authMode, setAuthMode] = useState("login"),
    [authOpen, setAuthOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]),
    [active, setActive] = useState<string | null>(null),
    [messages, setMessages] = useState<Message[]>([]),
    [folders, setFolders] = useState<Folder[]>([]);
  const [section, setSection] = useState("chat"),
    [search, setSearch] = useState(""),
    [sidebar, setSidebar] = useState(false),
    [collapsed, setCollapsed] = useState(false),
    [light, setLight] = useState(false);
  const [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const {
    modelList,
    model,
    providerError,
    validatingModel,
    loadModels,
    selectModel,
    resetModels,
  } = useProviderModels(api, setError);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [task, setTask] = useState<ChatTask>("auto");
  const [imageMode, setImageMode] = useState("vision");
  const [text, setText] = useState(""),
    [attachments, setAttachments] = useState<Attachment[]>([]),
    [files, setFiles] = useState<Attachment[]>([]),
    [images, setImages] = useState<Generated[]>([]),
    [busy, setBusy] = useState(false),
    [uploading, setUploading] = useState(false),
    [settings, setSettings] = useState(false);
  const [imagePrompt, setImagePrompt] = useState(""),
    [imageBusy, setImageBusy] = useState(false),
    [admin, setAdmin] = useState<AdminStats | null>(null),
    [tokenAction, setTokenAction] = useState<{
      purpose: string;
      token: string;
    } | null>(null);
  const abort = useRef<AbortController | null>(null),
    input = useRef<HTMLTextAreaElement>(null),
    fileInput = useRef<HTMLInputElement>(null);
  const refresh = useCallback(async () => {
    const [c, f] = await Promise.all([api("conversations"), api("folders")]);
    setConversations(c);
    setFolders(f);
  }, []);
  useEffect(() => {
    let mounted = true;
    async function initialize() {
      const a = await api("me").catch(() => null);
      if (!mounted) return;
      setLight(localStorage.getItem("chatpan-theme") === "light");
      const palette = localStorage.getItem("pip-palette");
      if (palette === "ice" || palette === "carbon") setTone(palette);
      const query = new URLSearchParams(location.search);
      if (query.get("token")) {
        setTokenAction({
          purpose: query.get("action") || "",
          token: query.get("token")!,
        });
        history.replaceState({}, "", location.pathname);
      }
      if (a) {
        setAccount(a);
        refresh().catch((e) => setError(e.message));
        loadModels();
      }
      setLoading(false);
    }
    initialize();
    return () => {
      mounted = false;
    };
  }, [refresh, loadModels]);
  useEffect(() => {
    if (account) return;
    // A browser may restore the entire JS heap on Back, including guest turns.
    const onRestore = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", onRestore);
    return () => window.removeEventListener("pageshow", onRestore);
  }, [account]);
  useEffect(() => {
    if (follow.current && thread.current)
      thread.current.scrollTop = thread.current.scrollHeight;
  }, [messages, busy, section]);
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  }, [text, section]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === "Escape") setSidebar(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCollapsed(false);
        setSidebar(window.innerWidth <= 760);
        requestAnimationFrame(() => searchRef.current?.focus());
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  const query = search.trim();
  useEffect(() => {
    if (!query || !account) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      api("conversations?search=" + encodeURIComponent(query))
        .then((data) => {
          if (!cancelled) setMatches(data);
        })
        .catch((e) => {
          if (!cancelled) setError(e.message);
        });
    }, 240);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, account, conversations]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  function theme() {
    setLight(!light);
    localStorage.setItem("chatpan-theme", light ? "dark" : "light");
  }
  async function openConversation(id: string) {
    if (busy || uploading) return;
    const seq = ++openSequence.current;
    try {
      const c = await api("conversations/" + id);
      if (seq !== openSequence.current) return;
      follow.current = true;
      setShowJump(false);
      if (id !== active) {
        setText("");
        setAttachments([]);
        setTask("auto");
        setImageMode("vision");
      }
      setActive(id);
      setMessages(c.messages);
      setSection("chat");
      setSidebar(false);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function newChat() {
    if (busy || uploading) return;
    ++openSequence.current;
    follow.current = true;
    setShowJump(false);
    setError("");
    setTask("auto");
    setImageMode("vision");
    setActive(null);
    setMessages([]);
    setAttachments([]);
    setText("");
    setSection("chat");
    setSidebar(false);
    requestAnimationFrame(() => input.current?.focus());
  }
  async function patchConversation(c: Conversation, data: unknown) {
    try {
      await api("conversations/" + c.id, "PATCH", data);
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function deleteConversation(id: string) {
    if (busy || uploading) return;
    if (!confirm("Xóa vĩnh viễn cuộc trò chuyện này?")) return;
    try {
      await api("conversations/" + id, "DELETE");
      if (active === id) newChat();
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function navigate(next: string) {
    setSidebar(false);
    if (!account && next !== "chat") {
      setAuthOpen(true);
      return;
    }
    ++openSequence.current;
    setSection(next);
    setError("");
    try {
      if (next === "files") setFiles(await api("files"));
      if (next === "images") setImages(await api("images"));
      if (next === "admin") setAdmin(await api("admin"));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function upload(list: FileList | File[] | null) {
    if (!list?.length || uploading || busy) return;
    if (attachments.length + list.length > 4) {
      setError("Mỗi tin nhắn có thể đính kèm tối đa 4 tệp.");
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    if (!account) {
      if (fileInput.current) fileInput.current.value = "";
      setAuthOpen(true);
      return;
    }
    ++openSequence.current;
    setSection("chat");
    setTask("auto");
    setUploading(true);
    setError("");
    try {
      for (const file of Array.from(list).slice(0, 4 - attachments.length)) {
        if (file.size > 8 * 1024 * 1024) throw new Error("Tệp vượt quá 8 MB.");
        const data = new FormData();
        data.append("file", file);
        const res = await fetch("/api/files", { method: "POST", body: data });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error);
        setAttachments((current) => [...current, result]);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }
  async function send(regenerate = false) {
    if (loading || busy || uploading || abort.current) return;
    const guest = !account;
    if (!regenerate && wantsImage(text, task) && attachments.length) {
      setError("Hãy bỏ tệp đính kèm để tạo ảnh hoặc tắt chế độ Tạo ảnh.");
      return;
    }
    if (
      account &&
      !regenerate &&
      !model &&
      !wantsImage(text, task) &&
      !requestedFormats(text).length
    ) {
      setError(providerError || "Chọn model trước khi gửi.");
      return;
    }
    if (!regenerate && !text.trim() && !attachments.length) return;
    ++openSequence.current;
    follow.current = true;
    setShowJump(false);
    const content = regenerate ? "" : text,
      attached = regenerate ? [] : attachments;
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true);
    setGeneratingImage(
      !guest &&
        (regenerate
          ? /!\[Ảnh đã tạo\]\(\/api\/images\//.test(
              messages.at(-1)?.content || "",
            )
          : wantsImage(content, task)),
    );
    setError("");
    let accepted = false;
    let id = active;
    const assistantId = crypto.randomUUID();
    try {
      if (account && !id) {
        const c = await api("conversations", "POST");
        id = c.id;
        setActive(id);
      }
      if (controller.signal.aborted)
        throw new DOMException("Aborted", "AbortError");
      if (!regenerate) {
        setText("");
        setAttachments([]);
        setMessages((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "user",
            content,
            attachmentIds: attached.map((a) => a.id),
            createdAt: new Date().toISOString(),
          },
        ]);
      } else
        setMessages((current) =>
          current.at(-1)?.role === "assistant" ? current.slice(0, -1) : current,
        );
      const response = await fetch(guest ? "/api/guest/chat" : "/api/chat", {
        method: "POST",
        ...(guest
          ? { credentials: "omit" as const, cache: "no-store" as const }
          : {}),
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(
          guest
            ? { turns: guestTurns(messages, content, regenerate), detailed }
            : {
                conversationId: id,
                content,
                model,
                attachments: attached.map((a) => a.id),
                regenerate,
                imageMode,
                task,
                detailed,
              },
        ),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error);
      }
      if (controller.signal.aborted)
        throw new DOMException("Aborted", "AbortError");
      accepted = true;
      setMessages((current) => [
        ...current,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          attachmentIds: [],
          createdAt: new Date().toISOString(),
        },
      ]);
      const reader = response.body!.getReader(),
        decoder = new TextDecoder();
      let buffer = "",
        streamError = "";
      let completed = false;
      while (true) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n");
        buffer = done ? "" : lines.pop() || "";
        for (const line of lines) {
          if (!line) continue;
          const data = JSON.parse(line);
          if (data.error) streamError = data.error;
          if (data.done) completed = data.success === true;
          if (data.preparing || data.documents || data.done) {
            setMessages((current) =>
              current.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      preparing: !!data.preparing,
                      documents: data.documents ?? m.documents,
                    }
                  : m,
              ),
            );
          }
          if (data.delta)
            setMessages((current) =>
              current.map((m) =>
                m.id === assistantId
                  ? { ...m, content: m.content + data.delta }
                  : m,
              ),
            );
        }
        if (done || controller.signal.aborted) break;
      }
      if (!controller.signal.aborted && (!completed || streamError))
        setError(streamError || "Phản hồi bị gián đoạn. Bạn có thể thử lại.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError(
          accepted
            ? "Phản hồi bị gián đoạn. Bạn có thể thử lại."
            : (e as Error).message,
        );
      }
      if (guest && !accepted && abort.current === controller)
        setMessages(messages);
      if (!accepted && !regenerate && abort.current === controller) {
        setText((current) => current || content);
        setAttachments((current) => (current.length ? current : attached));
      }
    } finally {
      if (abort.current === controller) {
        if (account) {
          await refresh().catch(() => {});
          if (id) {
            const c = await api("conversations/" + id).catch(() => null);
            if (c) setMessages(c.messages);
          }
        } else {
          // A stopped stream with no tokens should leave the user a retry action.
          setMessages((current) =>
            current.filter((m) => m.id !== assistantId || m.content.trim()),
          );
        }
        setBusy(false);
        abort.current = null;
      }
    }
  }
  async function auth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (authBusy) return;
    setAuthBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      if (authMode === "forgot") {
        const result = await api("auth/forgot", "POST", {
          email: data.get("email"),
        });
        setNotice(result.message);
        return;
      }
      if (
        authMode === "register" &&
        data.get("password") !== data.get("confirm")
      )
        throw new Error("Mật khẩu xác nhận không khớp.");
      await api("auth/" + authMode, "POST", {
        email: data.get("email"),
        password: data.get("password"),
        name: data.get("name") || undefined,
        remember: data.get("remember") === "on",
      });
      const profile = await api("me");
      // A guest thread must never be attached to the next signed-in account.
      abort.current?.abort();
      abort.current = null;
      setBusy(false);
      setMessages([]);
      setActive(null);
      setAttachments([]);
      if (messages.length) setText("");
      setAccount(profile);
      setAuthMode("login");
      setShowPassword(false);
      setAuthOpen(false);
      await refresh();
      await loadModels();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setAuthBusy(false);
    }
  }
  async function logout() {
    abort.current?.abort();
    try {
      await api("auth/logout", "POST");
      resetModels();
      // Discard every private draft, cached file and pending request.
      location.replace(location.pathname);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function generate(event: FormEvent) {
    event.preventDefault();
    if (imageBusy || !imagePrompt.trim()) return;
    setImageBusy(true);
    setError("");
    try {
      await api("images", "POST", { prompt: imagePrompt });
      setImages(await api("images"));
      setImagePrompt("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setImageBusy(false);
    }
  }
  function exportChat() {
    const data = new Blob([JSON.stringify({ messages }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = "chatpan-conversation.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  const visible = query ? (matches ?? []) : conversations;
  const welcome = !messages.length;
  const givenName = pipName(account?.name);
  const autoImage = wantsImage(text);
  const imageIntent = !!account && wantsImage(text, task);
  function choosePrompt(prompt: string) {
    setText(prompt);
    setTask("auto");
    input.current?.focus();
  }
  const composer = (
    <div className="composer-wrap">
      {!welcome && showJump && (
        <button
          className="jump"
          aria-label="Đến tin nhắn cuối"
          onClick={() => {
            if (thread.current)
              thread.current.scrollTop = thread.current.scrollHeight;
          }}
        >
          <ArrowDown size={18} />
        </button>
      )}

      <div className="composer">
        {attachments.length > 0 && (
          <div className="attachments">
            {attachments.map((file) => (
              <div key={file.id}>
                {file.mime.startsWith("image/") ? (
                  <img src={"/api/files/" + file.id} alt={file.name} />
                ) : (
                  <FileText size={24} />
                )}
                <span>{file.name}</span>
                <button
                  className="icon"
                  aria-label={"Bỏ " + file.name}
                  onClick={() =>
                    setAttachments((current) =>
                      current.filter((f) => f.id !== file.id),
                    )
                  }
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="composer-input">
          <textarea
            ref={input}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (task === "text" && !wantsImage(e.target.value))
                setTask("auto");
            }}
            placeholder={
              task === "image"
                ? "Mô tả ảnh bạn muốn tạo…"
                : "Hỏi chatPan bất cứ điều gì…"
            }
            autoComplete="off"
            aria-label="Tin nhắn"
            rows={1}
            maxLength={24000}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                send();
              }
            }}
            onPaste={(e) => {
              const pasted = Array.from(e.clipboardData.files);
              if (pasted.length) {
                e.preventDefault();
                upload(pasted);
              }
            }}
          />
        </div>
        {busy && (
          <div className="generation-status" role="status">
            <LoaderCircle size={14} className="spin" />
            {generatingImage
              ? "Đang tạo ảnh, vui lòng đợi…"
              : "Đang xử lý yêu cầu…"}
          </div>
        )}
        <div className="composer-bottom">
          <button
            className="attach"
            title="Đính kèm tối đa 4 tệp, 8 MB mỗi tệp"
            aria-label="Đính kèm tệp"
            onClick={() =>
              account ? fileInput.current?.click() : setAuthOpen(true)
            }
            disabled={uploading || busy || task === "image"}
          >
            {uploading ? (
              <LoaderCircle className="spin" size={18} />
            ) : (
              <Paperclip size={18} />
            )}
            <span>{uploading ? "Đang tải…" : "Đính kèm"}</span>
          </button>
          <button
            className="image-task"
            aria-pressed={imageIntent}
            disabled={
              busy || uploading || (!!attachments.length && !imageIntent)
            }
            onClick={() => {
              if (!account) return setAuthOpen(true);
              setTask(imageIntent ? (autoImage ? "text" : "auto") : "image");
              input.current?.focus();
            }}
          >
            <ImageIcon size={17} /> Tạo ảnh
          </button>
          <button
            className="deep-task"
            aria-pressed={detailed && !imageIntent}
            disabled={busy || imageIntent}
            title="Yêu cầu model phân tích kỹ, kiểm tra giả định và giải thích kết luận"
            onClick={() => setDetailed(!detailed)}
          >
            <Brain size={17} /> Phân tích sâu
          </button>
          {busy ? (
            <button
              className="send"
              aria-label="Dừng tạo"
              onClick={() => abort.current?.abort()}
            >
              <Square size={17} />
            </button>
          ) : (
            <button
              className="send"
              aria-label="Gửi tin nhắn"
              disabled={
                loading || uploading || (!text.trim() && !attachments.length)
              }
              onClick={() => send()}
            >
              <ArrowUp size={21} />
            </button>
          )}
        </div>
        {attachments.some((f) => f.mime.startsWith("image/")) && (
          <select
            aria-label="Chế độ phân tích ảnh"
            className="image-mode"
            value={imageMode}
            onChange={(e) => setImageMode(e.target.value)}
          >
            <option value="vision">Vision · gửi hình ảnh</option>
            <option value="ocr">OCR · chỉ gửi chữ</option>
          </select>
        )}
        <input
          hidden
          ref={fileInput}
          type="file"
          multiple
          accept=".png,.jpg,.jpeg,.webp,.pdf,.docx,.txt,.csv,.xlsx"
          onChange={(e) => upload(e.target.files)}
        />
      </div>
    </div>
  );
  const disclaimer =
    !loading && !account ? (
      <p className="disclaimer guest-note">
        <strong>Chế độ khách</strong> · ChatPan không lưu lịch sử. Tải lại trang
        để xóa cuộc trò chuyện.
      </p>
    ) : (
      <p className="disclaimer">
        chatPan có thể mắc lỗi. Hãy kiểm tra thông tin quan trọng.
      </p>
    );
  return (
    <div
      data-tone={tone}
      className={`app ${light ? "light" : ""} ${collapsed ? "collapsed" : ""}`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        upload(e.dataTransfer.files);
      }}
    >
      {sidebar && (
        <div className="drawer-scrim" onClick={() => setSidebar(false)} />
      )}
      <aside className={`sidebar ${sidebar ? "open" : ""}`}>
        <div className="brand">
          <Mark size={34} />
          <span>
            chat<span className="gold">Pan</span>
          </span>
          <button
            className="icon collapse-button"
            aria-label="Thu gọn thanh bên"
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft size={17} />
          </button>
          <button
            className="icon mobile-close"
            aria-label="Đóng menu"
            onClick={() => setSidebar(false)}
          >
            <X size={18} />
          </button>
        </div>
        <button
          className="new-chat"
          onClick={newChat}
          disabled={busy || uploading}
        >
          <MessageSquarePlus size={18} /> Cuộc trò chuyện mới
        </button>
        <label className="search">
          <Search size={17} />
          <input
            ref={searchRef}
            placeholder="Tìm trò chuyện"
            aria-label="Tìm cuộc trò chuyện"
            value={search}
            maxLength={200}
            onChange={(e) => {
              setSearch(e.target.value);
              setMatches(null);
            }}
          />
          {search ? (
            <button
              className="icon"
              aria-label="Xóa tìm kiếm"
              onClick={() => setSearch("")}
            >
              <X size={14} />
            </button>
          ) : (
            <kbd>Ctrl K</kbd>
          )}
        </label>
        <nav>
          {[
            [MessageSquare, "chat", "Trò chuyện"],
            [ImageIcon, "images", "Image Studio"],
            [FolderOpen, "files", "Thư viện tệp"],
            [LayoutDashboard, "dashboard", "Tổng quan"],
          ].map(([Icon, key, label]) => {
            const I = Icon as typeof Search;
            return (
              <button
                key={key as string}
                className={section === key ? "selected" : ""}
                onClick={() => navigate(key as string)}
              >
                <I size={18} />
                {label as string}
              </button>
            );
          })}
        </nav>
        <div className="history">
          {account && !query && (
            <>
              <div className="section-label">
                <span>Thư mục</span>
                <button
                  className="icon"
                  aria-label="Tạo thư mục"
                  onClick={() => {
                    setError("");
                    setEditing("folder");
                  }}
                >
                  <FolderPlus size={16} />
                </button>
              </div>
              {!folders.length && (
                <button
                  className="folder-conversation"
                  onClick={() => {
                    setError("");
                    setEditing("folder");
                  }}
                >
                  <Plus size={15} />
                  Thêm thư mục
                </button>
              )}
              {folders.map((f) => (
                <details key={f.id}>
                  <summary>
                    <FolderOpen size={14} />
                    {f.name}
                  </summary>
                  {visible
                    .filter((c) => c.folderId === f.id)
                    .map((c) => (
                      <button
                        className="folder-conversation"
                        key={c.id}
                        onClick={() => openConversation(c.id)}
                      >
                        {c.title}
                      </button>
                    ))}
                </details>
              ))}
            </>
          )}
          <div className="section-label recent">
            <span>{query ? "Kết quả tìm kiếm" : "Lịch sử trò chuyện"}</span>
          </div>
          {!visible.length && (
            <p className="empty-history">
              {query
                ? !account
                  ? "Đăng nhập để tìm trong lịch sử."
                  : matches
                    ? "Không tìm thấy kết quả."
                    : "Đang tìm…"
                : account
                  ? "Chưa có cuộc trò chuyện nào."
                  : "Bạn có thể trò chuyện ngay. Đăng nhập để lưu các cuộc trò chuyện mới."}
            </p>
          )}
          {visible.map((c) => (
            <div
              key={c.id}
              className={`history-item ${active === c.id ? "active" : ""}`}
            >
              <button
                disabled={busy || uploading}
                onClick={() => openConversation(c.id)}
              >
                {c.pinned ? (
                  <Pin size={15} className="gold" />
                ) : (
                  <MessageSquare size={15} />
                )}
                <span>{c.title}</span>
              </button>
              <details
                className="conversation-menu"
                name="thread-options"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget))
                    event.currentTarget.open = false;
                }}
              >
                <summary aria-label={"Tùy chọn " + c.title}>···</summary>
                <div>
                  <button
                    onClick={() => {
                      setError("");
                      setEditing(c);
                    }}
                  >
                    <Pencil size={14} />
                    Đổi tên
                  </button>
                  <button
                    onClick={() => patchConversation(c, { pinned: !c.pinned })}
                  >
                    <Pin size={14} />
                    {c.pinned ? "Bỏ ghim" : "Ghim"}
                  </button>
                  <select
                    aria-label="Chuyển vào thư mục"
                    value={c.folderId || ""}
                    onChange={(e) =>
                      patchConversation(c, { folderId: e.target.value || null })
                    }
                  >
                    <option value="">Không có thư mục</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                  <button onClick={() => deleteConversation(c.id)}>
                    <Trash2 size={14} />
                    Xóa
                  </button>
                </div>
              </details>
            </div>
          ))}
        </div>
        <div className="sidebar-bottom">
          <button
            className="sidebar-help"
            onClick={() => {
              setSidebar(false);
              setHelp(true);
            }}
          >
            <CircleHelp size={17} />
            Hướng dẫn sử dụng
          </button>
          <button
            className="profile"
            onClick={() => {
              setError("");
              setSidebar(false);
              if (account) setSettings(true);
              else setAuthOpen(true);
            }}
          >
            <span className="avatar">
              {account?.name.slice(0, 1).toUpperCase() || (
                <LockKeyhole size={16} />
              )}
            </span>
            <span>
              <strong>{account?.name || "Đăng nhập"}</strong>
              <small>
                {account ? "Tài khoản cá nhân" : "Đồng bộ lịch sử trò chuyện"}
              </small>
            </span>
            <Settings size={17} />
          </button>
        </div>
      </aside>
      <main>
        {section === "chat" && <StarField playing={effects} light={light} />}
        <header className="topbar">
          <button
            className="icon mobile-menu"
            aria-label="Mở menu"
            onClick={() => setSidebar(true)}
          >
            <Menu size={21} />
          </button>
          {collapsed && (
            <button
              className="icon desktop-expand"
              aria-label="Mở thanh bên"
              onClick={() => setCollapsed(false)}
            >
              <PanelLeft size={20} />
            </button>
          )}
          <span className="page-title">
            {section === "chat" ? (
              <>
                <span className="mobile-brand">
                  chat<span className="gold">Pan</span>
                </span>
                <span className="desktop-title">
                  <Sparkles size={16} className="gold" /> Trợ lý AI
                </span>
              </>
            ) : section === "images" ? (
              "Image Studio"
            ) : section === "files" ? (
              "Thư viện tệp"
            ) : section === "admin" ? (
              "Quản trị"
            ) : (
              "Tổng quan"
            )}
          </span>
          {account && section === "chat" && (
            <div className="top-model model-picker">
              <select
                aria-label="Chọn model"
                value={model}
                disabled={validatingModel || busy}
                onChange={(e) => {
                  setError("");
                  selectModel(e.target.value);
                }}
              >
                <option value="" disabled>
                  {validatingModel ? "Đang kết nối…" : "Chọn model AI"}
                </option>
                {modelList.map((m) => (
                  <option key={m.id}>{m.id}</option>
                ))}
              </select>
              <ChevronDown size={15} />
              {providerError && (
                <button
                  className="icon"
                  aria-label="Kết nối lại AI"
                  disabled={busy}
                  onClick={() => {
                    setError("");
                    loadModels();
                  }}
                >
                  <RefreshCw size={16} />
                </button>
              )}
            </div>
          )}
          <div className="account-access">
            {account ? (
              <button
                className="avatar"
                aria-label="Tài khoản"
                onClick={() => {
                  setError("");
                  setSettings(true);
                }}
              >
                {account.name[0]?.toUpperCase()}
              </button>
            ) : (
              !loading && (
                <button
                  className="welcome-login"
                  aria-label="Đăng nhập · Tạo không gian của bạn"
                  onClick={() => {
                    setError("");
                    setAuthOpen(true);
                  }}
                >
                  Đăng nhập <ArrowRight size={16} />
                </button>
              )
            )}
          </div>
          <div className="top-links">
            {section === "chat" && (
              <>
                <button
                  className="effects-switch"
                  aria-label={
                    effects ? "Tạm dừng hiệu ứng sao" : "Bật hiệu ứng sao"
                  }
                  aria-pressed={effects}
                  title={effects ? "Tạm dừng hiệu ứng sao" : "Bật hiệu ứng sao"}
                  onClick={toggleEffects}
                >
                  <OrbitIcon size={16} />
                  <span>Hiệu ứng</span>
                  {effects ? (
                    <Pause size={11} className="switch-symbol" />
                  ) : (
                    <Play size={11} className="switch-symbol" />
                  )}
                </button>
              </>
            )}
            <button className="icon" aria-label="Đổi giao diện" onClick={theme}>
              {light ? <Moon size={19} /> : <Sun size={19} />}
            </button>
            {section === "chat" && (
              <button
                className="welcome-login header-new-chat"
                aria-label="Chat mới"
                title="Cuộc trò chuyện mới"
                onClick={newChat}
                disabled={busy || uploading}
              >
                <Plus size={16} />
                <span>Chat mới</span>
              </button>
            )}
          </div>
        </header>
        {notice && (
          <div className="toast">
            <Check size={16} />
            {notice}
          </div>
        )}
        {error && !settings && !authOpen && !tokenAction && !editing && (
          <div role="alert" className="error-banner">
            {error}
            <button
              className="icon"
              aria-label="Đóng lỗi"
              onClick={() => setError("")}
            >
              <X size={16} />
            </button>
          </div>
        )}
        {section === "chat" && (
          <div className="chat-stage">
            {welcome && (
              <div className="chat-view start-view">
                <section className="welcome">
                  <Orbit />
                  <h1>
                    Mọi ý tưởng <span>bắt đầu từ đây.</span>
                  </h1>
                  <p>Bạn muốn khám phá điều gì cùng chatPan?</p>
                </section>
                {composer}
                <div className="suggestions">
                  {[
                    {
                      Icon: Lightbulb,
                      title: "Lên ý tưởng",
                      description: "Gợi ý dự án sáng tạo",
                      prompt:
                        "Gợi ý 5 dự án công nghệ có thể làm trong một tuần, kèm cách bắt đầu.",
                    },
                    {
                      Icon: GraduationCap,
                      title: "Học tập",
                      description: "Giải thích một chủ đề",
                      prompt:
                        "Giải thích trí tuệ nhân tạo bằng một ví dụ đời thường, sau đó đố tôi 3 câu.",
                    },
                    {
                      Icon: CodeXml,
                      title: "Lập trình",
                      description: "Viết và tối ưu mã",
                      prompt:
                        "Hướng dẫn tôi viết một ứng dụng quản lý công việc bằng JavaScript, kèm ví dụ chạy được.",
                    },
                  ].map(({ Icon, title, description, prompt }) => (
                    <button key={title} onClick={() => choosePrompt(prompt)}>
                      <span className="suggestion-icon">
                        <Icon size={19} />
                      </span>
                      <span>
                        <strong>{title}</strong>
                        <small>{description}</small>
                      </span>
                      <ArrowUpRight className="suggestion-arrow" size={15} />
                    </button>
                  ))}
                </div>

                {disclaimer}
              </div>
            )}
            {!welcome && (
              <div key="chat" className="conversation-panel">
                <div className="chat-view inside">
                  <div
                    className="chat-scroll"
                    ref={thread}
                    onScroll={(e) => {
                      const el = e.currentTarget;
                      follow.current =
                        el.scrollHeight - el.scrollTop - el.clientHeight < 90;
                      setShowJump(!follow.current);
                    }}
                  >
                    <div className="messages">
                      {messages.map((m, i) => (
                        <article key={m.id} className={`message ${m.role}`}>
                          <div className="message-avatar">
                            {m.role === "assistant" ? (
                              <Mark size={28} />
                            ) : account ? (
                              (givenName ||
                                account.name)?.[0]?.toLocaleUpperCase("vi")
                            ) : (
                              <UserRound size={16} />
                            )}
                          </div>
                          <div className="message-body">
                            <div className="message-meta">
                              <strong>
                                {m.role === "assistant"
                                  ? "Píp"
                                  : givenName || account?.name || "Bạn"}
                              </strong>
                              <time>
                                {new Date(m.createdAt).toLocaleTimeString(
                                  "vi-VN",
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )}
                              </time>
                              {m.role === "assistant" && <span>AI</span>}
                            </div>
                            {m.documents?.length ? (
                              <DocumentCards
                                files={m.documents}
                                content={m.content}
                              />
                            ) : m.preparing && busy ? (
                              <span className="file-preparing">
                                <LoaderCircle size={16} className="spin" />
                                Đang tạo tệp…
                              </span>
                            ) : (
                              <MessageContent
                                text={
                                  m.content ||
                                  (m.role === "assistant"
                                    ? generatingImage
                                      ? "Đang tạo ảnh…"
                                      : "Đang suy nghĩ…"
                                    : "")
                                }
                              />
                            )}
                            {m.role === "user" &&
                              m.attachmentIds.map((id) => (
                                <a
                                  className="message-attachment"
                                  key={id}
                                  href={"/api/files/" + id}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <Paperclip size={15} />
                                  Tệp đính kèm
                                </a>
                              ))}
                            <div className="message-actions">
                              <button
                                aria-label="Sao chép tin nhắn"
                                onClick={() =>
                                  (
                                    navigator.clipboard?.writeText(m.content) ??
                                    Promise.reject()
                                  )
                                    .then(() => setNotice("Đã sao chép."))
                                    .catch(() =>
                                      setError("Không thể truy cập clipboard."),
                                    )
                                }
                              >
                                <Copy size={14} />
                              </button>
                              {m.role === "assistant" &&
                                m.content.trim() &&
                                !(busy && i === messages.length - 1) &&
                                !m.content.startsWith("![Ảnh đã tạo](") && (
                                  <ExportButton
                                    content={answerBody(m.content)}
                                  />
                                )}
                              {m.role === "user" && (
                                <button
                                  aria-label="Dùng lại tin nhắn"
                                  onClick={() => {
                                    setText(m.content);
                                    input.current?.focus();
                                  }}
                                >
                                  <Pencil size={14} />
                                </button>
                              )}
                              {m.role === "user" &&
                                i === messages.length - 1 &&
                                !busy && (
                                  <button
                                    aria-label="Thử trả lời lại"
                                    onClick={() => send(true)}
                                  >
                                    <RotateCcw size={14} />
                                    Thử lại
                                  </button>
                                )}
                              {m.role === "assistant" &&
                                i === messages.length - 1 && (
                                  <button
                                    disabled={busy}
                                    aria-label="Tạo lại phản hồi"
                                    onClick={() => send(true)}
                                  >
                                    <RotateCcw size={14} />
                                  </button>
                                )}
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>

                  {composer}
                  {disclaimer}
                </div>
              </div>
            )}
          </div>
        )}
        {section === "dashboard" && (
          <section className="content-page">
            <div className="eyebrow">KHÔNG GIAN CÁ NHÂN</div>
            <h1>
              Chào {givenName || "bạn"} <span className="gold">✦</span>
            </h1>
            <p>Tiếp nối những ý tưởng còn dang dở.</p>
            <div className="stat-grid">
              <div>
                <MessageSquare />
                <strong>{conversations.length}</strong>
                <span>Cuộc trò chuyện gần đây</span>
              </div>
              <div>
                <Pin />
                <strong>{conversations.filter((c) => c.pinned).length}</strong>
                <span>Đã ghim</span>
              </div>
              <div>
                <Sparkles />
                <strong>{modelList.length}</strong>
                <span>Model trong danh sách</span>
              </div>
            </div>
            <h2>Gần đây</h2>
            {conversations.slice(0, 8).map((c) => (
              <button
                className="list-row"
                key={c.id}
                onClick={() => openConversation(c.id)}
              >
                <MessageSquare size={18} />
                <span>{c.title}</span>
                <ChevronRight size={16} />
              </button>
            ))}
            {!conversations.length && (
              <div className="empty-state">
                <MessageSquare />
                <p>Cuộc trò chuyện đầu tiên đang chờ bạn.</p>
                <button className="primary" onClick={newChat}>
                  Bắt đầu trò chuyện
                </button>
              </div>
            )}
            {providerError && <div className="info-card">{providerError}</div>}
          </section>
        )}
        {section === "files" && (
          <section className="content-page">
            <div className="eyebrow">TÀI LIỆU CỦA BẠN</div>
            <h1>Thư viện tệp</h1>
            <p>
              Tài liệu được lưu riêng tư. Đính kèm trong cuộc trò chuyện để phân
              tích.
            </p>
            <div className="info-card">
              Hỗ trợ PDF, DOCX, TXT, CSV, XLSX và ảnh JPEG, PNG, WebP. Tối đa 8
              MB mỗi tệp. OCR cần Tesseract trên server và chỉ trích xuất chữ;
              phân tích hình ảnh cần model hỗ trợ vision.
            </div>
            {files.map((f) => (
              <div className="list-row" key={f.id}>
                <FileText size={20} />
                <a href={"/api/files/" + f.id} target="_blank" rel="noreferrer">
                  {f.name}
                </a>
                <button
                  className="icon"
                  aria-label={"Dùng " + f.name + " trong chat"}
                  title="Dùng trong chat"
                  disabled={busy || uploading}
                  onClick={() => {
                    if (attachments.length >= 4) {
                      setError("Tối đa 4 tệp trong một tin nhắn.");
                      return;
                    }
                    if (!attachments.some((file) => file.id === f.id))
                      setAttachments((current) => [...current, f]);
                    setTask("auto");
                    navigate("chat");
                    requestAnimationFrame(() => input.current?.focus());
                  }}
                >
                  <MessageSquarePlus size={17} />
                </button>
                <button
                  className="icon"
                  aria-label={"Xóa " + f.name}
                  onClick={async () => {
                    if (confirm("Xóa tệp này?"))
                      try {
                        await api("files/" + f.id, "DELETE");
                        setAttachments((current) =>
                          current.filter((file) => file.id !== f.id),
                        );
                        setMessages((current) =>
                          current.map((m) =>
                            m.documents?.some((doc) => doc.id === f.id)
                              ? {
                                  ...m,
                                  documents: m.documents.filter(
                                    (doc) => doc.id !== f.id,
                                  ),
                                }
                              : m,
                          ),
                        );
                        setFiles(await api("files"));
                      } catch (e) {
                        setError((e as Error).message);
                      }
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {!files.length && (
              <div className="empty-state">
                <FolderOpen size={36} />
                <p>
                  Tệp bạn đính kèm và tệp Píp tạo trong chat sẽ xuất hiện ở đây.
                </p>
                <button className="primary" onClick={newChat}>
                  Mở cuộc trò chuyện
                </button>
              </div>
            )}
          </section>
        )}
        {section === "images" && (
          <section className="content-page">
            <div className="eyebrow">BIẾN Ý TƯỞNG THÀNH HÌNH ẢNH</div>
            <h1>
              Image <span className="gold">Studio</span>
            </h1>
            <p>Mô tả thế giới bạn muốn nhìn thấy.</p>
            <form onSubmit={generate} className="studio-form">
              <textarea
                disabled={imageBusy}
                aria-label="Mô tả ảnh"
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                placeholder="Một căn nhà nhỏ giữa rừng thông, nắng sớm xuyên qua tán lá…"
                required
                maxLength={4000}
              />
              <div>
                <span>1024 × 1024 · model do quản trị viên cấu hình</span>
                <button
                  className="primary"
                  disabled={imageBusy || !imagePrompt.trim()}
                >
                  {imageBusy ? (
                    <LoaderCircle className="spin" size={17} />
                  ) : (
                    <Sparkles size={17} />
                  )}
                  Tạo hình ảnh
                </button>
              </div>
            </form>
            <div className="info-card">
              Mô tả chủ thể, ánh sáng, màu sắc và phong cách. Ảnh đã tạo sẽ được
              lưu tại đây.
            </div>
            <div className="image-grid">
              {images.map((image) => (
                <div key={image.id}>
                  <a
                    href={"/api/images/" + image.id}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img src={"/api/images/" + image.id} alt={image.prompt} />
                  </a>
                  <p>{image.prompt}</p>
                  <a href={"/api/images/" + image.id} download="chatpan.webp">
                    <Download size={16} />
                    Tải ảnh
                  </a>
                  <button
                    className="icon"
                    aria-label="Xóa ảnh"
                    onClick={async () => {
                      if (confirm("Xóa ảnh?"))
                        try {
                          await api("images/" + image.id, "DELETE");
                          setImages(await api("images"));
                        } catch (e) {
                          setError((e as Error).message);
                        }
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
        {section === "admin" && (
          <section className="content-page">
            <h1>Quản trị</h1>
            {admin && (
              <>
                <div className="stat-grid">
                  <div>
                    <strong>{admin.users}</strong>
                    <span>Tài khoản</span>
                  </div>
                  <div>
                    <strong>{admin.conversations}</strong>
                    <span>Hội thoại</span>
                  </div>
                  <div>
                    <strong>{admin.requests}</strong>
                    <span>Yêu cầu đã ghi nhận</span>
                  </div>
                </div>
                <h2>Thống kê theo model</h2>
                {admin.usage.map((item) => (
                  <div
                    className="list-row"
                    key={item.model + ":" + item.success}
                  >
                    <span>{item.model}</span>
                    {item.success ? "Thành công" : "Gián đoạn"}{" "}
                    <strong>{item._count}</strong>
                  </div>
                ))}
                {!admin.usage.length && <p>Chưa ghi nhận yêu cầu.</p>}
                <h2>Danh sách model</h2>
                <p>
                  {admin.models?.map((m) => m.id).join(", ") ||
                    "Chưa tải được danh sách model."}
                </p>
              </>
            )}
          </section>
        )}
      </main>
      {help && (
        <Dialog title="Hướng dẫn sử dụng" onClose={() => setHelp(false)}>
          <button
            className="icon modal-close"
            aria-label="Đóng"
            onClick={() => setHelp(false)}
          >
            <X size={18} />
          </button>
          <div className="modal-logo">
            <Mark />
            chatPan
          </div>
          <h2>Bắt đầu trò chuyện</h2>
          <ul className="tips">
            <li>
              Có thể chat ngay ở chế độ khách. Lịch sử sẽ mất khi tải lại trang,
              đăng nhập hoặc bắt đầu chat mới. Nhấn Enter để gửi, Shift + Enter
              để xuống dòng.
            </li>
            <li>
              Nhấn Ctrl + K hoặc ⌘ + K để tìm trong tiêu đề và nội dung đã lưu.
            </li>
            <li>
              Nhắn “Gửi file Word cho t” để nhận tệp từ câu trả lời trước hoặc
              bấm Xuất tệp để chọn Word, PDF, Excel, PowerPoint, CSV, TXT hay
              Markdown. Ở chế độ khách, hãy tải tệp trước khi rời cuộc trò
              chuyện.
            </li>
            <li>
              Đính kèm tối đa 4 tệp, mỗi tệp 8 MB. Chọn OCR nếu chỉ muốn gửi
              phần chữ trong ảnh.
            </li>
            <li>
              Phân tích sâu yêu cầu model kiểm tra giả định và giải thích kết
              luận. Chất lượng tùy vào model đang dùng.
            </li>
            <li>
              Nút Tạo ảnh sáng lên khi nhận diện yêu cầu vẽ. Tắt nút này để chỉ
              nhận văn bản. Nhà cung cấp có thể tính phí khi kiểm tra model, trò
              chuyện và tạo ảnh.
            </li>
          </ul>
        </Dialog>
      )}
      {editing && (
        <Dialog
          title={editing === "folder" ? "Tạo thư mục" : "Đổi tên"}
          onClose={() => setEditing(null)}
        >
          <button
            className="icon modal-close"
            aria-label="Đóng"
            onClick={() => setEditing(null)}
          >
            <X size={18} />
          </button>
          <h2>
            {editing === "folder" ? "Tạo thư mục" : "Đổi tên cuộc trò chuyện"}
          </h2>
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const name = String(
                new FormData(event.currentTarget).get("name"),
              ).trim();
              if (!name) {
                setError("Hãy nhập tên.");
                return;
              }
              try {
                if (editing === "folder")
                  await api("folders", "POST", { name });
                else
                  await api("conversations/" + editing.id, "PATCH", {
                    title: name,
                  });
                await refresh();
                setEditing(null);
                setError("");
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            <label>
              {editing === "folder" ? "Tên thư mục" : "Tên cuộc trò chuyện"}
              <input
                name="name"
                required
                maxLength={editing === "folder" ? 80 : 120}
                defaultValue={editing === "folder" ? "" : editing.title}
              />
            </label>
            <button className="primary">Lưu</button>
          </form>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
        </Dialog>
      )}
      {(authOpen || tokenAction) && (
        <Dialog
          title="Tài khoản chatPan"
          onClose={() => {
            setAuthOpen(false);
            setShowPassword(false);
            setError("");
            setTokenAction(null);
          }}
        >
          <button
            className="icon modal-close"
            aria-label="Đóng"
            onClick={() => {
              setAuthOpen(false);
              setShowPassword(false);
              setError("");
              setTokenAction(null);
            }}
          >
            <X size={20} />
          </button>
          <div className="modal-logo">
            <Mark />
            chatPan
          </div>
          {tokenAction ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const data = new FormData(e.currentTarget);
                  const result = await api("auth/token", "POST", {
                    ...tokenAction,
                    password: data.get("password") || undefined,
                  });
                  setNotice(result.message);
                  setTokenAction(null);
                  setError("");
                  const updated = await api("me").catch(() => null);
                  if (updated) setAccount(updated);
                  else if (account) location.replace("/");
                  else {
                    setAuthMode("login");
                    setAuthOpen(true);
                  }
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              <h2>
                {tokenAction.purpose === "reset"
                  ? "Đặt lại mật khẩu"
                  : "Xác minh email"}
              </h2>
              {tokenAction.purpose === "reset" && (
                <label>
                  Mật khẩu mới
                  <input
                    name="password"
                    type="password"
                    minLength={10}
                    maxLength={128}
                    required
                    autoComplete="new-password"
                  />
                </label>
              )}
              <button className="primary">Xác nhận</button>
            </form>
          ) : (
            <>
              <h2>
                {authMode === "register"
                  ? "Tạo tài khoản"
                  : authMode === "forgot"
                    ? "Đặt lại mật khẩu"
                    : "Chào mừng trở lại"}
              </h2>
              <p>
                {authMode === "register"
                  ? "Tạo tài khoản để lưu ý tưởng của riêng bạn."
                  : authMode === "forgot"
                    ? "Nhập email để nhận liên kết đặt lại mật khẩu."
                    : "Đăng nhập để lưu các cuộc trò chuyện mới, sử dụng tệp và tạo ảnh."}
              </p>
              <form onSubmit={auth}>
                {authMode === "register" && (
                  <label>
                    Tên hiển thị
                    <input
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={80}
                    />
                  </label>
                )}
                <label>
                  Email
                  <input
                    name="email"
                    placeholder="ban@example.com"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                  />
                </label>
                {authMode !== "forgot" && (
                  <div className="password-wrap">
                    <label htmlFor="password">Mật khẩu</label>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        authMode === "login"
                          ? "current-password"
                          : "new-password"
                      }
                      minLength={10}
                      maxLength={128}
                      required
                      placeholder="Ít nhất 10 ký tự"
                    />
                    <button
                      type="button"
                      className="icon"
                      aria-label={
                        showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                      }
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                )}
                {authMode === "register" && (
                  <label>
                    Xác nhận mật khẩu
                    <input
                      name="confirm"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={10}
                    />
                  </label>
                )}
                {authMode === "login" && (
                  <div className="auth-options">
                    <label>
                      <input type="checkbox" name="remember" defaultChecked />
                      Ghi nhớ tôi
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("forgot");
                        setError("");
                        setShowPassword(false);
                      }}
                    >
                      Quên mật khẩu?
                    </button>
                  </div>
                )}
                <button className="primary" disabled={authBusy}>
                  {authMode === "register"
                    ? "Tạo tài khoản"
                    : authMode === "forgot"
                      ? "Gửi liên kết"
                      : "Đăng nhập"}
                  <ArrowRight size={16} />
                </button>
              </form>
              <button
                className="auth-switch"
                onClick={() => {
                  setAuthMode(authMode === "login" ? "register" : "login");
                  setShowPassword(false);
                  setError("");
                }}
              >
                {authMode === "register"
                  ? "Đã có tài khoản? Đăng nhập"
                  : authMode === "forgot"
                    ? "Quay lại đăng nhập"
                    : "Chưa có tài khoản? Đăng ký"}
              </button>
            </>
          )}
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
        </Dialog>
      )}
      {settings && account && (
        <Dialog
          title="Cài đặt"
          className="modal settings-modal"
          onClose={() => setSettings(false)}
        >
          <button
            className="icon modal-close"
            aria-label="Đóng cài đặt"
            onClick={() => setSettings(false)}
          >
            <X size={20} />
          </button>
          <h2>Cài đặt cá nhân</h2>
          {givenName && (
            <p>
              Píp sẽ gọi bạn là <strong>{givenName}</strong>.
            </p>
          )}
          <p>
            {account.email} ·{" "}
            {account.verified ? "Đã xác minh" : "Chưa xác minh email"}
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              try {
                await api("me", "PATCH", {
                  name: data.get("name"),
                  systemPrompt: data.get("systemPrompt"),
                });
                setAccount(await api("me"));
                setNotice("Đã lưu cài đặt.");
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            <label>
              Tên hiển thị
              <input
                name="name"
                defaultValue={account.name}
                required
                maxLength={80}
              />
            </label>
            <label>
              Chỉ dẫn cho trợ lý
              <textarea
                name="systemPrompt"
                defaultValue={pipPreferences(account.settings.systemPrompt)}
                maxLength={4000}
              />
            </label>
            <button className="primary">Lưu thay đổi</button>
          </form>
          <h3 className="palette-name">Màu nền</h3>
          <div className="palettes">
            {(
              [
                ["gold", "Ánh kim"],
                ["ice", "Ngọc lam"],
                ["carbon", "Than chì"],
              ] as const
            ).map(([color, label]) => (
              <button
                key={color}
                type="button"
                aria-pressed={!light && tone === color}
                className={`swatch ${color}-swatch`}
                onClick={() => {
                  setTone(color);
                  if (light) theme();
                  localStorage.setItem("pip-palette", color);
                }}
              >
                <i>{!light && tone === color && <Check size={17} />}</i>
                {label}
              </button>
            ))}
          </div>
          <div className="settings-actions">
            <button onClick={theme}>
              {light ? <Moon size={16} /> : <Sun size={16} />}Đổi giao diện
            </button>
            <button disabled={!messages.length || busy} onClick={exportChat}>
              <Download size={16} />
              Xuất hội thoại hiện tại
            </button>
            {!account.verified && (
              <button
                onClick={async () => {
                  try {
                    setNotice((await api("auth/verify", "POST")).message);
                  } catch (e) {
                    setError((e as Error).message);
                  }
                }}
              >
                <ShieldCheck size={16} />
                Gửi email xác minh
              </button>
            )}
            {account.role === "ADMIN" && (
              <button
                onClick={() => {
                  setSettings(false);
                  navigate("admin");
                }}
              >
                Bảng quản trị
              </button>
            )}
            <button onClick={logout}>
              <LogOut size={16} />
              Đăng xuất
            </button>
            <button
              className="danger"
              onClick={async () => {
                if (
                  confirm(
                    "Xóa tài khoản và toàn bộ dữ liệu? Không thể khôi phục.",
                  )
                )
                  try {
                    await api("me", "DELETE");
                    location.reload();
                  } catch (e) {
                    setError((e as Error).message);
                  }
              }}
            >
              <Trash2 size={16} />
              Xóa tài khoản
            </button>
          </div>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
        </Dialog>
      )}
    </div>
  );
}
