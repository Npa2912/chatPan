import fs from "node:fs";

const env = fs.readFileSync(".env.local", "utf8");

const get = (name) => {
  const line = env.split(/\r?\n/).find(x => x.startsWith(name + "="));
  return line?.slice(name.length + 1).trim().replace(/^["']|["']$/g, "");
};

const base = get("XINGCHI_BASE_URL").replace(/\/$/, "");
const key = get("XINGCHI_API_KEY");

for (const model of ["gpt-6.1-sol", "gpt-6-astra"]) {
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Say hello" }],
        max_tokens: 30
      }),
      signal: AbortSignal.timeout(20000)
    });

    console.log(`${model}: HTTP ${res.status}`);

    if (res.ok) {
      console.log("Response:", (await res.json()).choices?.[0]?.message?.content);
    } else {
      const error = await res.text();
      console.log("Error:", error.slice(0, 500));
    }
  } catch (err) {
    console.log(`${model}:`, err.message);
  }
}
