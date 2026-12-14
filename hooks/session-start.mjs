// SessionStart フック（resume と compact）：高くつく再開を知らせ、要約の後は引き継ぎを読み直させる。
import { readStdin } from "./lib.mjs";

const RESUME_TOKENS = 100_000;

const input = readStdin();
const out = {};

if (
  input.source === "resume" &&
  input.prompt_cache_likely_expired &&
  (input.context_tokens ?? 0) >= RESUME_TOKENS
) {
  const usd = input.estimated_cache_write_usd;
  const cost = usd == null ? "" : `、読み直しの目安 $${usd.toFixed(2)}`;
  out.systemMessage = `[dot-claude] 時間の空いた長い会話の再開です（約${Math.round(input.context_tokens / 1000)}kトークン${cost}）。続きが STATUS.md にあれば、新しいセッションで始める方が安く済みます。`;
}

if (input.source === "compact") {
  out.hookSpecificOutput = {
    hookEventName: "SessionStart",
    additionalContext:
      "[dot-claude] 会話が要約された直後。引き継ぎ（STATUS.md か作業フォルダの README.md の「## 引き継ぎ」）があれば読み直し、決定事項と食い違わないように続ける。",
  };
}

if (Object.keys(out).length > 0) console.log(JSON.stringify(out));
