// フック2本とステータスラインで使う共通の処理。
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const DIR = join(tmpdir(), "dot-claude-session");

export function readStdin() {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return {};
  }
}

function file(sessionId, kind) {
  return join(DIR, `${String(sessionId).replace(/[^\w-]/g, "_")}.${kind}.json`);
}

export function load(sessionId, kind, fallback) {
  try {
    return JSON.parse(readFileSync(file(sessionId, kind), "utf8"));
  } catch {
    return fallback;
  }
}

export function save(sessionId, kind, value) {
  mkdirSync(DIR, { recursive: true });
  writeFileSync(file(sessionId, kind), JSON.stringify(value));
}
