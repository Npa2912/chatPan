"use client";
import { useRef, useState, useEffect, type FormEvent } from "react";
import {
  FileDown,
  FileText,
  FileSpreadsheet,
  Presentation,
  FileType2,
  FileCode2,
  Download,
  LoaderCircle,
  X,
  ChevronDown,
  Check,
} from "lucide-react";
import {
  formats,
  formatInfo,
  fileStem,
  type DocumentLink,
  type Format,
} from "@/lib/documents/formats";
import { Dialog } from "./ui/dialog";
import { MessageContent } from "./message-content";

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function Badge({ format }: { format: Format }) {
  const Icon = {
    docx: FileText,
    xlsx: FileSpreadsheet,
    pdf: FileType2,
    pptx: Presentation,
    txt: FileText,
    md: FileCode2,
    csv: FileSpreadsheet,
  }[format];
  return (
    <span className="file-badge" data-format={format}>
      <Icon size={21} aria-hidden="true" />
    </span>
  );
}

export function DocumentCards({
  files,
  content,
}: {
  files: DocumentLink[];
  content: string;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="document-result">
      <p>{files.length > 1 ? "Các tệp đã sẵn sàng." : "Tệp đã sẵn sàng."}</p>
      {files.map((file) => {
        const format =
          formats.find((f) => formatInfo[f].mime === file.mime) ?? "txt";
        const label = "Tải xuống " + file.name;
        const action = (
          <>
            <Download size={16} />
            <span>Tải xuống</span>
          </>
        );
        return (
          <div key={file.id ?? file.name} className="file-card">
            <Badge format={format} />
            <div className="file-name">
              <strong title={file.name}>{file.name}</strong>
              <small>
                {formatInfo[format].label}
                {format !== "pdf" && " · " + format.toUpperCase()}
              </small>
            </div>
            {file.id ? (
              <a
                href={"/api/files/" + file.id}
                download={file.name}
                aria-label={label}
                className="file-download"
              >
                {action}
              </a>
            ) : (
              <button
                aria-label={label}
                className="file-download"
                onClick={() => {
                  if (file.base64) {
                    const data = Uint8Array.from(atob(file.base64), (ch) =>
                      ch.charCodeAt(0),
                    );
                    download(new Blob([data], { type: file.mime }), file.name);
                  }
                }}
              >
                {action}
              </button>
            )}
          </div>
        );
      })}
      <button
        className="file-preview"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <ChevronDown size={15} />
        {expanded ? "Ẩn nội dung" : "Xem nội dung"}
      </button>
      {expanded && (
        <div className="file-preview-content">
          <MessageContent text={content} />
        </div>
      )}
    </div>
  );
}

export function ExportButton({ content }: { content: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="export-action"
        title="Xuất tệp"
        aria-label="Xuất tệp"
        onClick={() => setOpen(true)}
      >
        <FileDown size={15} />
        Xuất tệp
      </button>
      {open && <ExportDialog content={content} close={() => setOpen(false)} />}
    </>
  );
}
function ExportDialog({
  content,
  close,
}: {
  content: string;
  close: () => void;
}) {
  const [format, setFormat] = useState<Format>("docx");
  const [name, setName] = useState(() => fileStem(content));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/exports", {
        method: "POST",
        cache: "no-store",
        credentials: "omit",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, format, name }),
      });
      if (!response.ok)
        throw new Error((await response.json()).error || "Không thể tạo tệp.");
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      download(blob, fileStem(name) + "." + format);
      close();
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof Error
            ? e.message
            : "Không thể tải tệp. Vui lòng thử lại.",
        );
    } finally {
      request.current = null;
      setPending(false);
    }
  }
  return (
    <Dialog
      title="Xuất câu trả lời"
      onClose={close}
      className="modal export-dialog"
    >
      <button className="icon modal-close" aria-label="Đóng" onClick={close}>
        <X size={18} />
      </button>
      <h2>Xuất câu trả lời</h2>
      <p>Chọn định dạng để tải nội dung về máy.</p>
      <form onSubmit={submit}>
        <div className="file-formats" role="group" aria-label="Định dạng tệp">
          {formats.map((f) => (
            <button
              type="button"
              key={f}
              disabled={pending}
              aria-pressed={format === f}
              onClick={() => setFormat(f)}
            >
              <Badge format={f} />
              <span>
                {formatInfo[f].label}
                <small>.{f}</small>
              </span>
              {format === f && <Check className="gold" size={15} />}
            </button>
          ))}
        </div>
        <label>
          Tên tệp
          <div className="file-input">
            <input
              required
              autoComplete="off"
              aria-label="Tên tệp"
              value={name}
              maxLength={65}
              disabled={pending}
              onChange={(e) => setName(e.target.value)}
            />
            <span>.{format}</span>
          </div>
        </label>
        {error && <p role="alert">{error}</p>}
        <button
          type="submit"
          className="primary"
          disabled={pending || !name.trim()}
        >
          {pending ? (
            <LoaderCircle className="spin" size={16} />
          ) : (
            <Download size={16} />
          )}{" "}
          {pending ? "Đang tạo tệp…" : "Tải xuống"}
        </button>
      </form>
    </Dialog>
  );
}
