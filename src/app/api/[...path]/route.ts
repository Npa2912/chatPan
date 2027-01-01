import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import {
  user,
  createSession,
  endSession,
  checkOrigin,
  rateLimit,
  HttpError,
  tokenHash,
} from "@/lib/security";
import {
  models,
  openChat,
  requireModel,
  validateModelAccess,
  ProviderError,
} from "@/lib/provider";
import { GUEST_MAX_CHARS, GUEST_MAX_TURNS } from "@/lib/guest-chat";
import { chatContext } from "@/lib/chat-context";
import { formats, type DocumentLink } from "@/lib/documents/formats";
import {
  documentPlan,
  canPackage,
  type DocumentPlan,
} from "@/lib/documents/plan";
import { renderDocuments, type GeneratedFile } from "@/lib/documents/render";
import { wantsImage } from "@/lib/image-intent";
import { generateImage } from "@/lib/image-generation";
import { parseUpload } from "@/lib/uploads";
import { sendToken } from "@/lib/mail";
export const runtime = "nodejs";
export const maxDuration = 300;
const credentials = z.object({
  email: z
    .email()
    .max(254)
    .transform((s) => s.toLowerCase()),
  password: z.string().min(10).max(128),
  name: z.string().trim().min(1).max(80).optional(),
  remember: z.boolean().optional(),
});
const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status });
async function limitedBytes(request: Request, limit: number) {
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        await reader.cancel();
        throw new HttpError(413, "YÃªu cáº§u quÃ¡ lá»›n.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const data = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.length;
  }
  return data;
}
async function body(request: Request) {
  try {
    return JSON.parse(
      new TextDecoder().decode(await limitedBytes(request, 1000000)),
    );
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, "JSON khÃ´ng há»£p lá»‡.");
  }
}

const guestRequest = z.strictObject({
  turns: z
    .array(
      z.strictObject({
        role: z.enum(["user", "assistant"]),
        content: z
          .string()
          .min(1)
          .max(GUEST_MAX_CHARS)
          .refine((value) => !!value.trim()),
      }),
    )
    .min(1)
    .max(GUEST_MAX_TURNS)
    .refine(
      (turns) =>
        turns.length % 2 === 1 &&
        turns.every(
          (turn, index) =>
            turn.role === (index % 2 === 0 ? "user" : "assistant") &&
            (turn.role === "assistant" || turn.content.length <= 24000),
        ) &&
        turns.reduce((size, turn) => size + turn.content.length, 0) <=
          GUEST_MAX_CHARS,
    ),
  detailed: z.boolean().default(false),
});

// This route never opens a session, looks up a conversation or accepts asset IDs.
// The guest cannot choose an arbitrary model or supply system instructions.
async function guestChat(request: NextRequest) {
  const { turns, detailed } = guestRequest.parse(await body(request));
  await rateLimit("guest:chat:global", 60, 60);
  const plan = documentPlan(turns);
  const upstreamAbort = new AbortController();
  if (plan.localReply)
    return chatStream(request, upstreamAbort, [plan.localReply], plan);
  const available = await models(request.signal);
  const selected = available.find((m) => m.default) ?? available[0];
  if (!selected) throw new HttpError(503, "ChÆ°a cÃ³ model kháº£ dá»¥ng.");
  const messages = await chatContext(
    turns.map((turn) => ({ ...turn, attachmentIds: [], imageMode: "vision" })),
    null,
    undefined,
    detailed,
    undefined,
    plan.instructions,
  );
  const { deltas } = await openChat(
    selected.id,
    messages,
    AbortSignal.any([request.signal, upstreamAbort.signal]),
    undefined,

  );
  return chatStream(request, upstreamAbort, deltas, plan);
}

function chatStream(
  request: NextRequest,
  upstreamAbort: AbortController,
  deltas: AsyncIterable<string> | string[],
  plan: DocumentPlan,
  hooks?: {
    save: (
      output: string,
      success: boolean,
      files: GeneratedFile[],
    ) => Promise<DocumentLink[]>;
    release: () => Promise<unknown>;
  },
) {
  const encoder = new TextEncoder();
  let cancelled = false;
  const stream = new ReadableStream({
    cancel() {
      cancelled = true;
      upstreamAbort.abort();
    },
    async start(controller) {
      let output = "";
      let success = false;
      let files: GeneratedFile[] = [];
      const emit = (data: unknown) => {
        if (!cancelled && !request.signal.aborted)
          controller.enqueue(encoder.encode(JSON.stringify(data) + "\n"));
      };
      try {
        for await (const delta of deltas) {
          if (output.length + delta.length > 200000)
            throw new Error("Output limit exceeded");
          output += delta;
          emit({ delta });
        }
        if (!output.trim()) throw new Error("empty");
        if (plan.formats.length && !cancelled && !request.signal.aborted) {
          if (!canPackage(output))
            throw new HttpError(
              400,
              "ChÆ°a nháº­n Ä‘Æ°á»£c ná»™i dung tÃ i liá»‡u. HÃ£y mÃ´ táº£ rÃµ ná»™i dung cáº§n soáº¡n hoáº·c chá»n Xuáº¥t tá»‡p á»Ÿ cÃ¢u tráº£ lá»i trÆ°á»›c.",
            );
          emit({ preparing: plan.formats });
          try {
            files = await renderDocuments(output, plan.formats);
          } catch (error) {
            if (error instanceof HttpError) throw error;
            throw new HttpError(
              500,
              "KhÃ´ng táº¡o Ä‘Æ°á»£c tá»‡p. HÃ£y thá»­ láº¡i báº±ng nÃºt Xuáº¥t tá»‡p dÆ°á»›i cÃ¢u tráº£ lá»i.",
            );
          }
        }
        success = !cancelled && !request.signal.aborted;
      } catch (error) {
        if (!request.signal.aborted)
          emit(
            error instanceof ProviderError
              ? {
                  error: error.message,
                  code: error.code,
                  providerStatus: error.upstreamStatus,
                  protocol: error.protocol,
                }
              : {
                  error:
                    error instanceof HttpError
                      ? error.message
                      : "Pháº£n há»“i bá»‹ giÃ¡n Ä‘oáº¡n. Báº¡n cÃ³ thá»ƒ thá»­ táº¡o láº¡i.",
                },
          );
      } finally {
        try {
          const completed = success ? files : [];
          const links = hooks
            ? await hooks.save(output, success, completed)
            : completed.map(({ data, ...info }) => ({
                ...info,
                base64: Buffer.from(data).toString("base64"),
              }));
          if (links.length) emit({ documents: links });
          emit({ done: true, success });
        } catch {
          emit({
            error: "KhÃ´ng lÆ°u Ä‘Æ°á»£c pháº£n há»“i. HÃ£y thá»­ láº¡i.",
            done: true,
            success: false,
          });
        } finally {
          await hooks?.release();
          if (!cancelled) controller.close();
        }
      }
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}

async function handler(
  request: NextRequest,
  ctx: { params: Promise<{ path: string[] }> },
) {
  let releaseLease: (() => Promise<unknown>) | undefined;
  try {
    const { path } = await ctx.params;
    const route = path.join("/");
    const method = request.method;
    if (!["GET", "HEAD"].includes(method)) checkOrigin(request);
    if (route.startsWith("auth/")) {
      if (method !== "POST")
        throw new HttpError(405, "PhÆ°Æ¡ng thá»©c khÃ´ng há»— trá»£.");
      if (
        ["auth/login", "auth/register", "auth/forgot", "auth/token"].includes(
          route,
        )
      )
        await rateLimit("auth:global", 100, 60);
      if (route === "auth/register" || route === "auth/login") {
        const input = credentials.parse(await body(request));
        await rateLimit("auth:" + tokenHash(input.email), 10, 900);
        let account = await db.user.findUnique({
          where: { email: input.email },
        });
        if (route === "auth/register") {
          if (account) throw new HttpError(409, "Email nÃ y Ä‘Ã£ Ä‘Æ°á»£c Ä‘Äƒng kÃ½.");
          if (!input.name) throw new HttpError(400, "Vui lÃ²ng nháº­p tÃªn.");
          account = await db.user.create({
            data: {
              email: input.email,
              name: input.name,
              password: await bcrypt.hash(input.password, 12),
              settings: { create: {} },
            },
          });
        } else if (
          !account ||
          !(await bcrypt.compare(input.password, account.password))
        )
          throw new HttpError(401, "Email hoáº·c máº­t kháº©u khÃ´ng Ä‘Ãºng.");
        await createSession(account!.id, input.remember);
        return json({
          id: account!.id,
          email: account!.email,
          name: account!.name,
          verified: account!.verified,
        });
      }
      if (route === "auth/logout") {
        await endSession();
        return json({ ok: true });
      }
      if (route === "auth/forgot") {
        const { email } = z
          .object({ email: z.email() })
          .parse(await body(request));
        if (!process.env.SMTP_HOST)
          throw new HttpError(503, "ChÆ°a cáº¥u hÃ¬nh email SMTP.");
        const account = await db.user.findUnique({
          where: { email: email.toLowerCase() },
        });
        if (account) await sendToken(account.email, "reset");
        return json({
          message: "Náº¿u tÃ i khoáº£n tá»“n táº¡i, liÃªn káº¿t Ä‘Ã£ Ä‘Æ°á»£c gá»­i.",
        });
      }
      if (route === "auth/verify") {
        const account = await user();
        await rateLimit("verify:" + account.id, 3, 3600);
        await sendToken(account.email, "verify");
        return json({ message: "ÄÃ£ gá»­i email xÃ¡c minh." });
      }
      if (route === "auth/token") {
        const input = z
          .object({
            token: z.string().length(64),
            purpose: z.enum(["reset", "verify"]),
            password: z.string().min(10).max(128).optional(),
          })
          .parse(await body(request));
        const token = await db.emailToken.findUnique({
          where: { hash: tokenHash(input.token) },
        });
        if (
          !token ||
          token.purpose !== input.purpose ||
          token.expiresAt < new Date()
        )
          throw new HttpError(400, "LiÃªn káº¿t khÃ´ng há»£p lá»‡ hoáº·c háº¿t háº¡n.");
        if (input.purpose === "reset" && !input.password)
          throw new HttpError(400, "Vui lÃ²ng nháº­p máº­t kháº©u má»›i.");
        const password = input.password
          ? await bcrypt.hash(input.password, 12)
          : undefined;
        await db.$transaction(async (tx) => {
          const used = await tx.emailToken.deleteMany({
            where: { hash: token.hash, expiresAt: { gt: new Date() } },
          });
          if (!used.count)
            throw new HttpError(400, "LiÃªn káº¿t khÃ´ng há»£p lá»‡ hoáº·c háº¿t háº¡n.");
          const account = await tx.user.update({
            where: { email: token.email },
            data:
              input.purpose === "verify" ? { verified: true } : { password },
          });
          if (input.purpose === "reset") {
            await tx.emailToken.deleteMany({
              where: { email: account.email, purpose: "reset" },
            });
            await tx.session.deleteMany({ where: { userId: account.id } });
          }
        });
        return json({ message: "ThÃ nh cÃ´ng. Báº¡n cÃ³ thá»ƒ Ä‘Äƒng nháº­p." });
      }
      throw new HttpError(404, "KhÃ´ng tÃ¬m tháº¥y.");
    }
    // Direct downloads do not read account data, call AI or persist the submitted text.
    if (route === "exports" && method === "POST") {
      const input = z
        .strictObject({
          content: z.string().trim().min(1).max(200000),
          format: z.enum(formats),
          name: z.string().max(100).optional(),
        })
        .parse(await body(request));
      await rateLimit("exports:global", 60, 60);
      const [file] = await renderDocuments(
        input.content,
        [input.format],
        input.name,
      );
      return new Response(file.data, {
        headers: {
          "Content-Type": file.mime,
          "Content-Disposition":
            "attachment; filename*=UTF-8''" + encodeURIComponent(file.name),
          "Cache-Control": "private, no-store",
        },
      });
    }
    if (route === "guest/chat" && method === "POST")
      return await guestChat(request);
    const account = await user();
    if (method !== "GET") await rateLimit("write:" + account.id, 60, 60);
    if (route === "me") {
      if (method === "GET")
        return json({
          id: account.id,
          name: account.name,
          email: account.email,
          role: account.role,
          verified: account.verified,
          settings: await db.userSettings.upsert({
            where: { userId: account.id },
            create: { userId: account.id },
            update: {},
          }),
        });
      if (method === "PATCH") {
        const input = z
          .object({
            name: z.string().trim().min(1).max(80),
            systemPrompt: z.string().max(4000),
          })
          .parse(await body(request));
        await db.user.update({
          where: { id: account.id },
          data: {
            name: input.name,
            settings: {
              upsert: {
                create: { systemPrompt: input.systemPrompt },
                update: { systemPrompt: input.systemPrompt },
              },
            },
          },
        });
        return json({ ok: true });
      }
      if (method === "DELETE") {
        await db.$transaction([
          db.emailToken.deleteMany({ where: { email: account.email } }),
          db.user.delete({ where: { id: account.id } }),
        ]);
        (await cookies()).delete("chatpan_session");
        return json({ ok: true });
      }
    }
    if (route === "models" && method === "GET")
      return json(await models(request.signal));
    if (route === "models/validate" && method === "POST") {
      await rateLimit("model-probe:" + account.id, 10, 60);
      const { model } = z
        .object({ model: z.string().min(1).max(200) })
        .parse(await body(request));
      return json(await validateModelAccess(model, request.signal));
    }
    if (route === "folders") {
      if (method === "GET")
        return json(
          await db.folder.findMany({ where: { userId: account.id } }),
        );
      if (method === "POST") {
        const { name } = z
          .object({ name: z.string().trim().min(1).max(80) })
          .parse(await body(request));
        return json(
          await db.folder.create({ data: { name, userId: account.id } }),
        );
      }
    }
    if (route === "conversations") {
      if (method === "GET") {
        const search = request.nextUrl.searchParams
          .get("search")
          ?.slice(0, 200);
        return json(
          await db.conversation.findMany({
            where: {
              userId: account.id,
              ...(search
                ? {
                    OR: [
                      { title: { contains: search, mode: "insensitive" } },
                      {
                        messages: {
                          some: {
                            content: { contains: search, mode: "insensitive" },
                          },
                        },
                      },
                    ],
                  }
                : {}),
            },
            orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
            take: 100,
          }),
        );
      }
      if (method === "POST")
        return json(
          await db.conversation.create({ data: { userId: account.id } }),
        );
    }
    if (path.length === 2 && path[0] === "conversations" && path[1]) {
      const conversation = await db.conversation.findFirst({
        where: { id: path[1], userId: account.id },
      });
      if (!conversation) throw new HttpError(404, "KhÃ´ng tÃ¬m tháº¥y há»™i thoáº¡i.");
      if (method === "GET") {
        const messages = await db.message.findMany({
          where: { conversationId: conversation.id },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: -500,
        });
        const ids = messages.flatMap((m) =>
          m.role === "assistant" ? m.attachmentIds : [],
        );
        if (!ids.length) return json({ ...conversation, messages });
        const attachments = await db.attachment.findMany({
          where: { userId: account.id, id: { in: ids } },
          select: { id: true, name: true, mime: true },
        });
        const byId = new Map(attachments.map((f) => [f.id, f]));
        return json({
          ...conversation,
          messages: messages.map((m) =>
            m.role !== "assistant"
              ? m
              : {
                  ...m,
                  documents: m.attachmentIds
                    .map((id) => byId.get(id))
                    .filter(Boolean),
                },
          ),
        });
      }
      if (method === "PATCH") {
        const input = z
          .object({
            title: z.string().trim().min(1).max(120).optional(),
            pinned: z.boolean().optional(),
            folderId: z.string().nullable().optional(),
          })
          .parse(await body(request));
        if (
          input.folderId &&
          !(await db.folder.findFirst({
            where: { id: input.folderId, userId: account.id },
          }))
        )
          throw new HttpError(404, "KhÃ´ng tÃ¬m tháº¥y thÆ° má»¥c.");
        return json(
          await db.conversation.update({
            where: { id: conversation.id },
            data: input,
          }),
        );
      }
      if (method === "DELETE") {
        await db.conversation.delete({ where: { id: conversation.id } });
        return json({ ok: true });
      }
    }
    if (route === "files") {
      if (method === "GET")
        return json(
          await db.attachment.findMany({
            where: { userId: account.id },
            select: { id: true, name: true, mime: true, createdAt: true },
            orderBy: { createdAt: "desc" },
            take: 100,
          }),
        );
      if (method === "POST") {
        if (
          Number(request.headers.get("content-length") || 0) >
          9 * 1024 * 1024
        )
          throw new HttpError(413, "Tá»‡p quÃ¡ lá»›n.");
        const bytes = await limitedBytes(request, 9 * 1024 * 1024);
        const form = await new Response(bytes, {
          headers: {
            "Content-Type": request.headers.get("content-type") || "",
          },
        })
          .formData()
          .catch(() => {
            throw new HttpError(400, "Dá»¯ liá»‡u táº£i lÃªn khÃ´ng há»£p lá»‡.");
          });
        const file = form.get("file");
        if (!(file instanceof File)) throw new HttpError(400, "Thiáº¿u tá»‡p.");
        const parsed = await parseUpload(file).catch((error) => {
          if (error instanceof HttpError) throw error;
          throw new HttpError(
            400,
            "KhÃ´ng Ä‘á»c Ä‘Æ°á»£c tá»‡p. HÃ£y kiá»ƒm tra Ä‘á»‹nh dáº¡ng vÃ  ná»™i dung.",
          );
        });
        return json(
          await db.attachment.create({
            data: {
              userId: account.id,
              name: file.name.slice(0, 200),
              ...parsed,
              data: new Uint8Array(parsed.data),
            },
            select: { id: true, name: true, mime: true },
          }),
        );
      }
    }
    if (path.length === 2 && path[0] === "files" && path[1]) {
      const file = await db.attachment.findFirst({
        where: { id: path[1], userId: account.id },
      });
      if (!file) throw new HttpError(404, "KhÃ´ng tÃ¬m tháº¥y tá»‡p.");
      if (method === "DELETE") {
        await db.attachment.delete({ where: { id: file.id } });
        return json({ ok: true });
      }
      if (method === "GET")
        return new Response(file.data, {
          headers: {
            "Content-Type": file.mime,
            "Content-Disposition": `${file.mime.startsWith("image/") ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(file.name)}`,
            "Cache-Control": "private, no-store",
          },
        });
    }
    if (route === "chat" && method === "POST") {
      await rateLimit("chat:" + account.id, 20, 60);
      const input = z
        .object({
          conversationId: z.string(),
          content: z.string().max(24000),
          model: z.string().max(200).default(""),
          task: z.enum(["auto", "text", "image"]).default("auto"),
          attachments: z.array(z.string()).max(4).default([]),
          regenerate: z.boolean().default(false),
          detailed: z.boolean().default(false),
          imageMode: z.enum(["vision", "ocr"]).default("vision"),
        })
        .parse(await body(request));
      if (
        !input.content.trim() &&
        !input.attachments.length &&
        !input.regenerate
      )
        throw new HttpError(400, "Vui lÃ²ng nháº­p ná»™i dung.");
      const conversation = await db.conversation.findFirst({
        where: { id: input.conversationId, userId: account.id },
        include: {
          messages: {
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: 40,
          },
        },
      });
      if (!conversation) throw new HttpError(404, "KhÃ´ng tÃ¬m tháº¥y há»™i thoáº¡i.");
      const leaseToken = crypto.randomUUID();
      const lease = await db.$queryRaw<
        { conversationId: string }[]
      >`INSERT INTO "ChatLease" ("conversationId","token","expiresAt") VALUES (${conversation.id},${leaseToken},${new Date(Date.now() + 300000)}) ON CONFLICT ("conversationId") DO UPDATE SET "token" = EXCLUDED."token", "expiresAt" = EXCLUDED."expiresAt" WHERE "ChatLease"."expiresAt" < (NOW() AT TIME ZONE 'UTC') RETURNING "conversationId"`;
      if (!lease.length)
        throw new HttpError(
          409,
          "Cuá»™c trÃ² chuyá»‡n Ä‘ang táº¡o pháº£n há»“i. Vui lÃ²ng Ä‘á»£i hoáº·c dá»«ng trÆ°á»›c khi gá»­i tiáº¿p.",
        );
      releaseLease = () =>
        db.chatLease.deleteMany({
          where: { conversationId: conversation.id, token: leaseToken },
        });
      let history = conversation.messages.reverse();
      const previousImage =
        history.at(-1)?.role === "assistant" &&
        /!\[áº¢nh Ä‘Ã£ táº¡o\]\(\/api\/images\/[a-zA-Z0-9_-]+\)/.test(
          history.at(-1)!.content,
        );
      let replaceAssistantId: string | undefined;
      let pendingUser:
        | {
            conversationId: string;
            role: string;
            content: string;
            attachmentIds: string[];
            imageMode: string;
          }
        | undefined;
      if (input.regenerate) {
        const last = history.at(-1);
        if (last?.role === "assistant") {
          replaceAssistantId = last.id;
          history = history.slice(0, -1);
        }
        if (history.at(-1)?.role !== "user")
          throw new HttpError(400, "KhÃ´ng cÃ³ tin nháº¯n Ä‘á»ƒ táº¡o láº¡i.");
      } else {
        pendingUser = {
          conversationId: conversation.id,
          role: "user",
          content: input.content,
          attachmentIds: [...new Set(input.attachments)],
          imageMode: input.imageMode,
        };
        history.push({
          ...pendingUser,
          id: crypto.randomUUID(),
          createdAt: new Date(),
        });
      }
      const prompt = history.at(-1)!.content.trim();
      const imageTask = input.regenerate
        ? previousImage
        : wantsImage(prompt, input.task);
      if (imageTask) {
        if (!prompt) throw new HttpError(400, "Vui lÃ²ng nháº­p mÃ´ táº£ áº£nh.");
        if (prompt.length > 4000)
          throw new HttpError(400, "MÃ´ táº£ áº£nh tá»‘i Ä‘a 4.000 kÃ½ tá»±.");
        if (history.at(-1)!.attachmentIds.length)
          throw new HttpError(
            400,
            "Táº¡o áº£nh hiá»‡n há»— trá»£ mÃ´ táº£ vÄƒn báº£n. HÃ£y bá» tá»‡p Ä‘Ã­nh kÃ¨m; chá»‰nh sá»­a áº£nh chÆ°a Ä‘Æ°á»£c há»— trá»£.",
          );
        await rateLimit("images:" + account.id, 5, 60);
        const image = await generateImage(prompt, request.signal);
        const saved = await db.$transaction(async (tx) => {
          const saved = await tx.generatedImage.create({
            data: { userId: account.id, prompt, data: image.data },
          });
          if (pendingUser) await tx.message.create({ data: pendingUser });
          if (replaceAssistantId)
            await tx.message.deleteMany({
              where: {
                id: replaceAssistantId,
                conversationId: conversation.id,
              },
            });
          await tx.message.create({
            data: {
              conversationId: conversation.id,
              role: "assistant",
              content: `![áº¢nh Ä‘Ã£ táº¡o](/api/images/${saved.id})\n\n[Táº£i áº£nh](/api/images/${saved.id}?download=1)`,
            },
          });
          await tx.conversation.update({
            where: { id: conversation.id },
            data: {
              updatedAt: new Date(),
              ...(pendingUser && history.length === 1
                ? { title: prompt.slice(0, 70) }
                : {}),
            },
          });
          await tx.apiUsage.create({
            data: { userId: account.id, model: image.model, success: true },
          });
          return saved;
        });
        await releaseLease();
        return new Response(
          JSON.stringify({ done: true, success: true, imageId: saved.id }) +
            "\n",
          {
            headers: {
              "Content-Type": "application/x-ndjson",
              "Cache-Control": "no-store",
            },
          },
        );
      }
      const plan = documentPlan(history);
      if (!input.model && !plan.localReply)
        throw new HttpError(400, "Chá»n model trÆ°á»›c khi gá»­i.");
      const settings = await db.userSettings.findUnique({
        where: { userId: account.id },
      });
      const messages = await chatContext(
        history,
        account.id,
        settings?.systemPrompt,
        input.detailed,
        account.name,
        plan.instructions,
      );
      const upstreamAbort = new AbortController();
      let deltas: AsyncIterable<string> | string[];
      if (plan.localReply) deltas = [plan.localReply];
      else {
        await requireModel(input.model, request.signal);
        ({ deltas } = await openChat(
          input.model,
          messages,
          AbortSignal.any([request.signal, upstreamAbort.signal]),
          undefined,

        ));
      }
      if (pendingUser) {
        try {
          await db.message.create({ data: pendingUser });
        } catch (error) {
          upstreamAbort.abort();
          throw error;
        }
      }
      return chatStream(request, upstreamAbort, deltas, plan, {
        async save(output, success, files) {
          const saved: { id: string; name: string; mime: string }[] = [];
          if (output.trim() && (!replaceAssistantId || success)) {
            await db.$transaction(async (tx) => {
              if (replaceAssistantId)
                await tx.message.deleteMany({
                  where: {
                    id: replaceAssistantId,
                    conversationId: conversation.id,
                  },
                });
              for (const file of files) {
                saved.push(
                  await tx.attachment.create({
                    data: { ...file, userId: account.id, text: output },
                    select: { id: true, name: true, mime: true },
                  }),
                );
              }
              await tx.message.create({
                data: {
                  conversationId: conversation.id,
                  role: "assistant",
                  content: output,
                  attachmentIds: saved.map((file) => file.id),
                },
              });
            });
          }
          await db.conversation.update({
            where: { id: conversation.id },
            data: {
              updatedAt: new Date(),
              ...(pendingUser && history.length === 1
                ? { title: prompt.slice(0, 70) || "PhÃ¢n tÃ­ch tá»‡p" }
                : {}),
            },
          });
          if (!plan.localReply)
            await db.apiUsage.create({
              data: { userId: account.id, model: input.model, success },
            });
          return saved;
        },
        release: releaseLease,
      });
    }
    if (route === "images" && method === "GET")
      return json(
        await db.generatedImage.findMany({
          where: { userId: account.id },
          select: { id: true, prompt: true, createdAt: true },
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
      );
    if (route === "images" && method === "POST") {
      await rateLimit("images:" + account.id, 5, 60);
      const input = z
        .object({ prompt: z.string().trim().min(1).max(4000) })
        .parse(await body(request));
      const { data } = await generateImage(input.prompt, request.signal);
      return json(
        await db.generatedImage.create({
          data: {
            userId: account.id,
            prompt: input.prompt,
            data: new Uint8Array(data),
          },
          select: { id: true, prompt: true, createdAt: true },
        }),
      );
    }
    if (path.length === 2 && path[0] === "images" && path[1]) {
      const image = await db.generatedImage.findFirst({
        where: { id: path[1], userId: account.id },
      });
      if (!image) throw new HttpError(404, "KhÃ´ng tÃ¬m tháº¥y áº£nh.");
      if (method === "DELETE") {
        await db.generatedImage.delete({ where: { id: image.id } });
        return json({ ok: true });
      }
      if (method === "GET")
        return new Response(image.data, {
          headers: {
            "Content-Type": "image/webp",
            ...(request.nextUrl.searchParams.get("download") === "1"
              ? { "Content-Disposition": 'attachment; filename="chatpan.webp"' }
              : {}),
            "Cache-Control": "private, no-store",
          },
        });
    }
    if (route === "admin" && method === "GET") {
      if (account.role !== "ADMIN")
        throw new HttpError(403, "Chá»‰ quáº£n trá»‹ viÃªn Ä‘Æ°á»£c phÃ©p truy cáº­p.");
      return json({
        users: await db.user.count(),
        conversations: await db.conversation.count(),
        requests: await db.apiUsage.count(),
        usage: await db.apiUsage.groupBy({
          by: ["model", "success"],
          _count: true,
        }),
        models: await models().catch(() => null),
      });
    }
    throw new HttpError(404, "KhÃ´ng tÃ¬m tháº¥y.");
  } catch (error) {
    await releaseLease?.().catch(() => {});
    if (request.signal.aborted) return new Response(null, { status: 499 });
    if (error instanceof z.ZodError)
      return json(
        {
          error: "Dá»¯ liá»‡u khÃ´ng há»£p lá»‡. Vui lÃ²ng kiá»ƒm tra cÃ¡c trÆ°á»ng Ä‘Ã£ nháº­p.",
          details: error.issues.map((i) => i.path.join(".")),
        },
        400,
      );
    if (error instanceof ProviderError)
      return json(
        {
          error: error.message,
          code: error.code,
          providerStatus: error.upstreamStatus,
          protocol: error.protocol,
        },
        error.status,
      );
    if (error instanceof HttpError)
      return json({ error: error.message }, error.status);
    if (
      typeof error === "object" &&
      error &&
      "code" in error &&
      error.code === "P2002"
    )
      return json({ error: "Dá»¯ liá»‡u Ä‘Ã£ tá»“n táº¡i." }, 409);
    console.error("API request failed", error);
    return json({ error: "KhÃ´ng thá»ƒ xá»­ lÃ½ yÃªu cáº§u. Vui lÃ²ng thá»­ láº¡i." }, 500);
  }
}
export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
