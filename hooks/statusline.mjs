// ステータスライン：会話の量を画面に出し、session-check.mjs が読めるようにファイルへ書く。
import { readStdin, save } from "./lib.mjs";

const input = readStdin();
const cw = input.context_window ?? {};
const tokens = cw.total_input_tokens ?? 0;
if (input.session_id) save(input.session_id, "usage", { tokens });

const model = input.model?.display_name ?? "";
const pct = cw.used_percentage == null ? "" : ` ${Math.floor(cw.used_percentage)}%`;
console.log(`[${model}] ${Math.round(tokens / 1000)}k${pct}`);
