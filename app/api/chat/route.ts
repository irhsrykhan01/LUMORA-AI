import { NextRequest, NextResponse } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type ChatMessage = { role: "user" | "assistant"; content: string };
const buckets = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;
function rateLimit(key: string) {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_REQUESTS - 1 };
  }
  if (current.count >= MAX_REQUESTS) return { allowed: false, remaining: 0 };
  current.count += 1;
  return { allowed: true, remaining: MAX_REQUESTS - current.count };
}
export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Gemini API belum dikonfigurasi. Tambahkan GEMINI_API_KEY di Environment Variables." }, { status: 503 });
  const clientKey = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = rateLimit(clientKey);
  if (!limit.allowed) return NextResponse.json({ error: "Batas sementara tercapai. Coba lagi satu menit lagi." }, { status: 429 });
  try {
    const body = await request.json();
    const messages = body.messages as ChatMessage[];
    const mode = body.mode === "advanced" ? "advanced" : "standard";
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 24) return NextResponse.json({ error: "Percakapan tidak valid." }, { status: 400 });
    if (messages.some((m) => !m || !["user","assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 8000)) return NextResponse.json({ error: "Pesan tidak valid atau terlalu panjang (maks. 8.000 karakter)." }, { status: 400 });
    if (messages[messages.length - 1]?.role !== "user") return NextResponse.json({ error: "Pesan terakhir harus berasal dari pengguna." }, { status: 400 });
    const model = mode === "advanced" ? (process.env.GEMINI_ADVANCED_MODEL || "gemini-3.8-flash") : (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite");
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "You are Lumora, a helpful, clear, friendly AI assistant. Reply in the user's language. Be accurate, explain uncertainty, and never claim to have browsed the web, opened files, or performed actions unless a connected tool actually did so. For learning requests, teach step by step. Keep responses age-appropriate and safe." }] },
        contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        generationConfig: { temperature: 0.7, maxOutputTokens: 1400 },
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" }
        ]
      }),
      cache: "no-store"
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || "Gemini gagal memproses permintaan.", model }, { status: response.status });
    const answer = data?.candidates?.[0]?.content?.parts?.map((part: {text?: string}) => part.text || "").join("").trim();
    if (!answer) return NextResponse.json({ error: "AI tidak menghasilkan jawaban. Coba ubah pesanmu." }, { status: 502 });
    return NextResponse.json({ answer, model, remaining: limit.remaining });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan saat memproses permintaan." }, { status: 500 });
  }
}