import {
  answerBody,
  requestedFormats,
  simpleExport,
  formatInfo,
  type Format,
} from "./formats";

type Turn = { role: string; content: string; attachmentIds?: string[] };
export type DocumentPlan = {
  formats: Format[];
  localReply?: string;
  instructions?: string;
};
const noContent =
  "Bạn muốn Píp đưa nội dung nào vào tệp? Hãy gửi nội dung hoặc mô tả chủ đề cần soạn.";
export function canPackage(text: string) {
  return (
    !!text.trim() &&
    !/^(?:[^\n]{0,100}(?:không thể|không (?:hỗ trợ|đính kèm|gửi được)|chưa thể|cannot|can't|unable to).{0,90}(?:file|tệp|đính kèm|gửi|download|attach)|!\[Ảnh đã tạo\]|Bạn muốn Píp đưa nội dung nào)/iu.test(
      text.trim(),
    ) &&
    !/sandbox:\/mnt\/data\/|\x60\x60\x60(?:powershell|ps1)\b/i.test(text)
  );
}

export function documentPlan(turns: Turn[]): DocumentPlan {
  const latest = turns.at(-1);
  if (!latest) return { formats: [] };
  const previous = turns.at(-2);
  const replyingToQuestion =
    previous?.role === "assistant" && previous.content === noContent;
  let formats = requestedFormats(latest.content);
  if (
    !formats.length &&
    replyingToQuestion &&
    !/^(?:thôi|hủy|huỷ|không|dừng|bỏ qua|cancel|stop)/iu.test(
      latest.content.trim(),
    )
  )
    formats = requestedFormats(turns.at(-3)?.content ?? "");
  if (!formats.length) return { formats };
  if (!latest.attachmentIds?.length && simpleExport(latest.content)) {
    if (!previous || replyingToQuestion)
      return { formats: [], localReply: noContent };
    if (
      previous.role === "assistant" &&
      canPackage(answerBody(previous.content))
    )
      return { formats, localReply: answerBody(previous.content) };
  }
  const names = formats.map((f) => formatInfo[f].label).join(", ");
  return {
    formats,
    instructions: [
      "chatPan tự tạo và đính kèm tệp " +
        names +
        " trực tiếp từ câu trả lời sau khi bạn soạn xong.",
      "Chỉ viết nội dung tài liệu hoàn chỉnh bằng Markdown, đúng ngôn ngữ người dùng yêu cầu. Tận dụng nội dung hội thoại và dữ liệu trong tệp, giữ số liệu, tên và các yêu cầu định dạng. Không thêm lời chào hay lời dẫn ngoài tài liệu.",
      "Không viết hướng dẫn tạo tệp, mã tạo tệp, đường dẫn tải hoặc lời từ chối vì không thể đính kèm. Không bọc toàn bài trong khối mã. Không bịa thông tin còn thiếu.",
      formats.some((f) => f === "xlsx" || f === "csv")
        ? "Trình bày dữ liệu dưới dạng một bảng Markdown có hàng tiêu đề và từng cột riêng, không thêm văn bản ngoài bảng."
        : "Bắt đầu bằng # tiêu đề, dùng ## cho đề mục, danh sách và bảng khi cần.",
      formats.includes("pptx")
        ? "Dùng # cho trang bìa. Mỗi ## mở một slide mới, mỗi slide có 3 đến 5 ý ngắn gọn. Không ghi số slide vào tiêu đề."
        : "",
    ]
      .filter(Boolean)
      .join("\n"),
  };
}
