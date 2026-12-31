// Only plain text from the open tab can be sent as guest context.
export const GUEST_MAX_TURNS = 39;
export const GUEST_MAX_CHARS = 60_000;
type Turn = { role: string; content: string };

export function guestTurns(
  messages: Turn[],
  content: string,
  regenerate: boolean,
) {
  let index = messages.length - 1;
  if (regenerate) {
    if (messages[index]?.role === "assistant") index--;
    if (messages[index]?.role !== "user") return [];
    content = messages[index--].content;
  }
  const turns = [{ role: "user", content }];
  let remaining = GUEST_MAX_CHARS - content.length;
  // Keep complete pairs, skipping any unanswered turns after a cancelled stream.
  while (index > 0 && turns.length < GUEST_MAX_TURNS) {
    const answer = messages[index--];
    const question = messages[index];
    if (
      answer.role !== "assistant" ||
      question.role !== "user" ||
      !answer.content.trim()
    )
      continue;
    remaining -= answer.content.length + question.content.length;
    if (remaining < 0) break;
    turns.unshift(
      { role: "user", content: question.content },
      { role: "assistant", content: answer.content },
    );
    index--;
  }
  return turns;
}
