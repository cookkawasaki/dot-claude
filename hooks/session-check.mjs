// UserPromptSubmit フック：会話の量か画像の数がしきい値を初めて超えたときだけ、区切りの提案を促す1行を差し込む。
import { readFileSync } from "node:fs";
import { load, readStdin, save } from "./lib.mjs";

const TOKEN_STEPS = [150_000, 300_000];
const IMAGE_STEP = 10;

// ステータスラインが書いた値が無いときは、会話の記録から最後の応答の使用量を読む（記録の形は公式に書かれていないので、読めなければ数えない）
function fromTranscript(path) {
  let tokens = 0;
  let images = 0;
  let lines = [];
  try {
    lines = readFileSync(path, "utf8").split("\n");
  } catch {
    return { tokens, images };
  }
  for (const line of lines) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry.isSidechain) continue;
    const message = entry.message ?? {};
    const usage = message.usage;
    if (entry.type === "assistant" && usage) {
      tokens =
        (usage.input_tokens ?? 0) +
        (usage.cache_read_input_tokens ?? 0) +
        (usage.cache_creation_input_tokens ?? 0);
    }
    if (entry.type !== "user" || !Array.isArray(message.content)) continue;
    for (const block of message.content) {
      if (block?.type === "image") images++;
      if (block?.type === "tool_result" && Array.isArray(block.content)) {
        images += block.content.filter((b) => b?.type === "image").length;
      }
    }
  }
  return { tokens, images };
}

const input = readStdin();
const id = input.session_id;
if (!id) process.exit(0);

const counted = fromTranscript(input.transcript_path);
const tokens = load(id, "usage", {}).tokens || counted.tokens;
const fired = load(id, "fired", []);

const reasons = [];
for (const step of TOKEN_STEPS) {
  const key = `tokens-${step}`;
  if (tokens >= step && !fired.includes(key)) {
    reasons.push(`会話が約${step / 10_000}万トークンを超えた`);
    fired.push(key);
  }
}
if (counted.images >= IMAGE_STEP && !fired.includes("images")) {
  reasons.push(`画像が${IMAGE_STEP}枚以上になった`);
  fired.push("images");
}
if (reasons.length === 0) process.exit(0);

save(id, "fired", fired);
console.log(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext: `[dot-claude] ${reasons.join("・")}。この返事の終わりに、handover スキルの「3. 区切りを知らせる」に従って区切りを提案する。子セッションと、数分で終わる作業なら無視する。`,
    },
  }),
);
