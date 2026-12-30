// Gọi từng công cụ ở chế độ không tương tác và đọc dòng sự kiện JSON nó in ra.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";

const WINDOWS = process.platform === "win32";
const texts = (events) => events.map((e) => e.item).filter((i) => i?.type === "agent_message");

export const AGENTS = {
  claude: {
    skills: ".claude/skills", notes: "CLAUDE.md", model: "sonnet",
    env: { CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" },
    // --setting-sources project giữ cho skill và cài đặt của máy không lẫn vào.
    args: ({ model, id, turn, turns }) => ["-p", "--model", model, "--setting-sources", "project", "--output-format", "stream-json", "--verbose", "--max-turns", "6",
      ...(turns === 1 ? ["--no-session-persistence"] : [turn ? "--resume" : "--session-id", id])],
    parse(events) {
      const result = events.find((e) => e.type === "result");
      const tools = events.filter((e) => e.type === "assistant").flatMap((e) => e.message.content).filter((c) => c.type === "tool_use");
      return {
        text: result?.result,
        error: result?.is_error ? result.result || result.subtype : undefined,
        loaded: tools.some((t) => t.name === "Skill" && t.input.skill === "giong-viet"),
        wrote: tools.some((t) => ["Write", "Edit"].includes(t.name)),
      };
    },
  },
  codex: {
    skills: ".agents/skills", notes: "AGENTS.md", model: "gpt-6.3-astra",
    // Bỏ config của máy thì mất luôn kiểu sandbox, và trên Windows thiếu nó Codex không đọc nổi SKILL.md.
    args: ({ model, id, turn, turns }) => ["exec", ...(turn ? ["resume"] : ["--sandbox", "read-only"]), "--json", "--skip-git-repo-check", "--ignore-user-config", "--ignore-rules", "--model", model,
      ...(WINDOWS ? ["-c", 'windows.sandbox="elevated"'] : []), ...(turns === 1 ? ["--ephemeral"] : []), ...(turn ? [id] : []), "-"],
    cleanup: (id) => ["delete", "--force", id],
    parse(events) {
      const reads = events.filter((e) => e.type === "item.completed").map((e) => e.item).filter((i) => i.type === "command_execution" && /giong-viet[\\/]+SKILL\.md/.test(i.command));
      const loaded = reads.some((i) => i.exit_code === 0);
      const failed = events.find((e) => e.type === "turn.failed")?.error.message;
      return {
        id: events.find((e) => e.type === "thread.started")?.thread_id,
        text: texts(events).filter((i) => i.phase !== "commentary").at(-1)?.text,
        // Đọc hỏng thì Codex vẫn viết bài mà không có luật. Tính là lỗi chạy, kẻo điểm của skill bị sai.
        error: failed ?? (reads.length && !loaded ? "Codex gọi skill nhưng không đọc được SKILL.md" : undefined),
        loaded,
        wrote: events.some((e) => e.item?.type === "file_change"),
      };
    },
  },
  gemini: {
    skills: ".agents/skills", notes: "GEMINI.md", model: "auto",
    // Chế độ không tương tác mặc định cấm activate_skill nên phải mở riêng công cụ này.
    files: { "policy.toml": '[[rule]]\ntoolName = "activate_skill"\ndecision = "allow"\npriority = 100\n' },
    args: ({ model, id, turn }) => ["--prompt", "", "--model", model, "--output-format", "stream-json", "--skip-trust", "--policy", "policy.toml", turn ? "--resume" : "--session-id", id],
    parse(events) {
      const result = events.find((e) => e.type === "result");
      const tools = events.filter((e) => e.type === "tool_use");
      const done = new Set(events.filter((e) => e.type === "tool_result" && e.status === "success").map((e) => e.tool_id));
      const lastTool = events.findLastIndex((e) => e.type === "tool_result");
      return {
        text: events.slice(lastTool + 1).filter((e) => e.type === "message" && e.role === "assistant").map((e) => e.content).join(""),
        error: result?.status === "error" ? result.error?.message ?? "gemini báo lỗi" : undefined,
        loaded: tools.some((t) => t.tool_name === "activate_skill" && t.parameters.name === "giong-viet" && done.has(t.tool_id)),
        wrote: tools.some((t) => ["write_file", "replace"].includes(t.tool_name)),
      };
    },
  },
};

// Node không chạy thẳng được file .cmd của npm nếu không qua shell, nên đọc xem nó trỏ tới đâu rồi gọi đích.
export function findBin(name, env = process.env) {
  const asCommand = (file) => (/\.[cm]?js$/.test(file) ? [process.execPath, file] : [file]);
  const custom = env[`${name.toUpperCase()}_BIN`];
  if (custom) return asCommand(custom);
  if (!WINDOWS) return [name];
  for (const dir of (env.PATH ?? env.Path ?? "").split(delimiter).filter(Boolean)) {
    if (existsSync(join(dir, `${name}.exe`))) return [join(dir, `${name}.exe`)];
    const shim = join(dir, `${name}.cmd`);
    const target = existsSync(shim) && readFileSync(shim, "utf8").match(/"%dp0%\\([^"]+)"\s+%\*/)?.[1];
    if (target) return asCommand(join(dir, target));
  }
  throw new Error(`không tìm thấy ${name}. Cài nó, hoặc đặt ${name.toUpperCase()}_BIN trỏ tới file chạy`);
}

export function parseEvents(out) {
  const events = [];
  for (const line of out.split(/\r?\n/)) {
    if (!line.startsWith("{")) continue;
    try {
      events.push(JSON.parse(line));
    } catch {
      throw new Error(`dòng JSON hỏng: ${line.slice(0, 200)}`);
    }
  }
  return events;
}

function killTree(p) {
  if (WINDOWS) return void spawnSync("taskkill", ["/pid", String(p.pid), "/t", "/f"]);
  try {
    process.kill(-p.pid, "SIGKILL");
  } catch (e) {
    if (e.code !== "ESRCH") throw e;
  }
}

export function exec([file, ...first], args, { cwd, input = "", env = {}, timeoutMs }) {
  return new Promise((resolve, reject) => {
    // Ngoài Windows, detached đặt tiến trình vào nhóm riêng để lúc quá giờ dừng được cả con của nó.
    const p = spawn(file, [...first, ...args], { cwd, env: { ...process.env, ...env }, detached: !WINDOWS, windowsHide: true });
    let out = "", err = "", timedOut = false;
    const timer = setTimeout(() => { timedOut = true; killTree(p); }, timeoutMs);
    p.stdout.setEncoding("utf8").on("data", (d) => (out += d));
    p.stderr.setEncoding("utf8").on("data", (d) => (err += d));
    p.stdin.on("error", () => {}); // tiến trình thoát sớm thì mã thoát và stderr đã nói lý do
    p.on("error", (e) => { clearTimeout(timer); reject(new Error(`không chạy được ${file}: ${e.message}`)); });
    p.on("close", (code) => {
      clearTimeout(timer);
      if (timedOut) reject(new Error(`quá ${timeoutMs / 1000} giây`));
      else resolve({ out, err, code });
    });
    p.stdin.end(input);
  });
}

// Mỗi đề chạy trong một thư mục tạm riêng. skillFile rỗng là không cài skill.
export async function ask({ turns, notes }, { agent, model, skillFile, timeoutMs, bin = findBin(agent) }) {
  const a = AGENTS[agent];
  const cwd = mkdtempSync(join(tmpdir(), "giong-viet-"));
  let id = randomUUID();
  const total = { loaded: false, wrote: false };
  try {
    if (notes) writeFileSync(join(cwd, a.notes), notes);
    for (const [name, content] of Object.entries(a.files ?? {})) writeFileSync(join(cwd, name), content);
    if (skillFile) {
      const dest = join(cwd, a.skills, "giong-viet");
      mkdirSync(dest, { recursive: true });
      cpSync(skillFile, join(dest, "SKILL.md"));
    }
    for (const [turn, input] of turns.entries()) {
      const { out, err, code } = await exec(bin, a.args({ model, id, turn, turns: turns.length }), { cwd, input, env: a.env, timeoutMs });
      const r = a.parse(parseEvents(out));
      if (r.error || !r.text?.trim()) throw new Error(`${agent} không trả bài (mã thoát ${code}): ${r.error ?? (err.trim() || out).slice(-300)}`);
      id = r.id ?? id;
      total.text = r.text;
      total.loaded ||= r.loaded;
      total.wrote ||= r.wrote;
    }
    return total;
  } finally {
    if (a.cleanup && turns.length > 1) await exec(bin, a.cleanup(id), { cwd, timeoutMs }).catch((e) => console.error(`chưa xóa được phiên ${id}: ${e.message}`));
    // Windows có khi còn giữ thư mục. Rác trong thư mục tạm không đáng để mất kết quả.
    try {
      rmSync(cwd, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch (e) {
      console.error(`chưa xóa được ${cwd}: ${e.code}`);
    }
  }
}
