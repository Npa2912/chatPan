import fs from "node:fs";

const env = fs.readFileSync(".env.local", "utf8");
const get = (name) => {
  const line = env.split(/\r?\n/).find(x => x.startsWith(name + "="));
  return line?.slice(name.length + 1).trim().replace(/^["']|["']$/g, "");
};

const base = get("XINGCHI_BASE_URL")?.replace(/\/$/, "");
const key = get("XINGCHI_API_KEY");

if (!base || !key) {
  console.error("Thiếu XINGCHI_BASE_URL hoặc XINGCHI_API_KEY");
  process.exit(1);
}

try {
  const res = await fetch(base + "/models", {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(15000)
  });

  console.log("HTTP STATUS:", res.status);
  const body = await res.json();
  console.log(JSON.stringify({
    error: body.error,
    models: body.data?.map(m => m.id)
  }, null, 2));
} catch (e) {
  console.error("Lỗi kết nối:", e.message);
}
