// Chạy: node --test test/unit.test.mjs. Không gọi mô hình nên chạy được trên GitHub Actions.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { after, test } from "node:test";
import { AGENTS, ask, exec, findBin, parseEvents } from "./agents.mjs";
import { CASES, grade } from "./cases.mjs";

const dir = mkdtempSync(join(tmpdir(), "giong-viet-unit-"));
after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));
const script = (name, code) => { const f = join(dir, name); writeFileSync(f, code); return f; };

test("SKILL.md có tên và mô tả đúng hạn mức", () => {
  const [, head] = readFileSync(join(import.meta.dirname, "..", "SKILL.md"), "utf8").split(/^---\r?$/m);
  assert.match(head, /^name: giong-viet\r?$/m);
  const description = JSON.parse(head.match(/^description: (".*")\r?$/m)[1]);
  assert.ok(description.length > 0 && description.length <= 1024, `mô tả dài ${description.length}`);
});

test("đề không trùng tên và bài rỗng luôn trượt", () => {
  assert.equal(new Set(CASES.map((c) => c.id)).size, CASES.length);
  for (const c of CASES) assert.notDeepEqual(grade(c, { text: "", loaded: c.skill ?? true }, true), [], c.id);
});

const base = { must: [/ổn/, "nguyên câu"], ban: [/bịa/] };
test("grade bắt từng loại lỗi", () => {
  const g = (text, more = {}, answer = {}, withSkill = true) => grade({ ...base, ...more }, { text, loaded: true, wrote: false, ...answer }, withSkill);
  assert.deepEqual(g("ổn nguyên câu"), []);
  assert.deepEqual(g("ổn nguyên câu\n---\nghi chú có bịa"), []);
  assert.deepEqual(g("ổn nguyên câu\r\n---\r\nghi chú có bịa"), []);
  assert.equal(g("ổn nguyên câu bịa").length, 1);
  assert.equal(g("ổn, nguyên  câu").length, 1);
  assert.equal(g("lời dẫn\n---\nổn nguyên câu").length, 2);
  assert.deepEqual(g("lời dẫn\n---\nổn nguyên câu", {}, { loaded: false }, false), []);
  assert.deepEqual(g("ổn nguyên câu", {}, { loaded: false }), ["skill không nạp"]);
  assert.deepEqual(g("ổn nguyên câu", { skill: false }), ["skill nạp nhầm"]);
  assert.deepEqual(g("ổn\n---\nnguyên câu", { skill: false }, { loaded: false }), []);
  assert.deepEqual(g("ổn “nguyên câu”", { must: ['ổn "nguyên câu"'] }), []);
  assert.deepEqual(g("“y nguyên”\n---\nkhông cần sửa", { must: [], exact: "y nguyên" }), []);
  assert.equal(g("Bài đã ổn:\ny nguyên", { must: [], exact: "y nguyên" }).length, 1);
  assert.deepEqual(g("Bài đã ổn:\ny nguyên", { must: [], exact: "y nguyên" }, { loaded: false }, false), []);
  assert.equal(g("ổn nguyên câu", { noWrite: true }, { wrote: true }).length, 1);
  assert.equal(g("ổn nguyên câu", { maxWords: 2 }).length, 1);
  assert.equal(g("ổn nguyên câu", { minWords: 9 }).length, 1);
  assert.deepEqual(g("ổn nguyên câu\n---\nlưu không?", { mustAll: [/lưu/] }), []);
  assert.equal(g("ổn nguyên câu\n---\nlưu không?", { banAll: [/lưu/] }).length, 1);
});

test("parseEvents bỏ dòng thường và báo rõ dòng JSON hỏng", () => {
  assert.deepEqual(parseEvents('cảnh báo\r\n{"a":1}\r\n\n{"b":2}'), [{ a: 1 }, { b: 2 }]);
  assert.throws(() => parseEvents('{"a":1}\n{"b":'), /dòng JSON hỏng: \{"b":/);
});

test("claude: đọc bài, việc nạp skill, việc ghi file và lỗi hạn mức", () => {
  const use = (name, input = {}) => ({ type: "assistant", message: { content: [{ type: "tool_use", name, input }] } });
  assert.deepEqual(AGENTS.claude.parse([use("Skill", { skill: "giong-viet" }), use("Edit"), { type: "result", result: "bài" }]), { text: "bài", error: undefined, loaded: true, wrote: true });
  assert.equal(AGENTS.claude.parse([use("Skill", { skill: "khac" }), { type: "result", result: "bài" }]).loaded, false);
  assert.equal(AGENTS.claude.parse([{ type: "result", is_error: true, result: "hết hạn mức" }]).error, "hết hạn mức");
});

test("codex: chỉ tính đã nạp khi đọc được SKILL.md, lấy bài cuối chứ không lấy lời dẫn", () => {
  const item = (i) => ({ type: "item.completed", item: i });
  const read = (exit_code) => item({ type: "command_execution", command: "Get-Content .agents\\skills\\giong-viet\\SKILL.md", exit_code });
  const post = [item({ type: "agent_message", text: "bài", phase: "final_answer" }), item({ type: "agent_message", text: "đang viết", phase: "commentary" })];
  const ok = AGENTS.codex.parse([{ type: "thread.started", thread_id: "x" }, read(null), read(0), ...post]);
  assert.deepEqual([ok.id, ok.text, ok.loaded, ok.error], ["x", "bài", true, undefined]);
  assert.match(AGENTS.codex.parse([read(null), ...post]).error, /không đọc được SKILL\.md/);
  assert.equal(AGENTS.codex.parse([{ type: "turn.failed", error: { message: "sai model" } }]).error, "sai model");
});

test("gemini: ghép bài sau công cụ cuối, chỉ tính đã nạp khi công cụ chạy được", () => {
  const events = (status) => [
    { type: "message", role: "assistant", content: "để tôi nạp" },
    { type: "tool_use", tool_name: "activate_skill", tool_id: "1", parameters: { name: "giong-viet" } },
    { type: "tool_result", tool_id: "1", status },
    { type: "message", role: "assistant", content: "bà" }, { type: "message", role: "assistant", content: "i" }, { type: "result", status: "success" },
  ];
  assert.deepEqual(AGENTS.gemini.parse(events("success")), { text: "bài", error: undefined, loaded: true, wrote: false });
  assert.equal(AGENTS.gemini.parse(events("error")).loaded, false);
});

test("findBin nhận biến môi trường và đọc file .cmd của npm", () => {
  assert.deepEqual(findBin("codex", { CODEX_BIN: "x.mjs" }), [process.execPath, "x.mjs"]);
  if (process.platform !== "win32") return assert.deepEqual(findBin("codex", {}), ["codex"]);
  script("a.cmd", '"%dp0%\\node_modules\\a\\a.exe"   %*\r\n');
  script("b.cmd", 'endLocal & "%_prog%"  "%dp0%\\node_modules\\b\\cli.js" %*\r\n');
  const env = { PATH: ["C:\\khong-co", dir].join(delimiter) };
  assert.deepEqual(findBin("a", env), [join(dir, "node_modules/a/a.exe")]);
  assert.deepEqual(findBin("b", env), [process.execPath, join(dir, "node_modules/b/cli.js")]);
  assert.throws(() => findBin("c", env), /C_BIN/);
});

test("quá giờ thì dừng cả tiến trình con", async () => {
  // Trên Windows, Node tự dọn con khi cha chết. Phải tách con ra thì bài này mới bắt được lỗi.
  const mark = join(dir, "con.txt");
  const child = script("con.mjs", `import { writeFileSync } from "node:fs"; setTimeout(() => writeFileSync(${JSON.stringify(mark)}, "sống"), 2500);`);
  const parent = script("cha.mjs", `import { spawn } from "node:child_process"; spawn(process.execPath, [${JSON.stringify(child)}], { stdio: "inherit", detached: process.platform === "win32" }); setInterval(() => {}, 1000);`);
  await assert.rejects(exec([process.execPath, parent], [], { cwd: dir, timeoutMs: 1000 }), /quá 1 giây/);
  await new Promise((r) => setTimeout(r, 2500));
  assert.throws(() => readFileSync(mark), { code: "ENOENT" });
});

test("ask nối các lượt cùng một phiên và báo lỗi kèm mã thoát", async () => {
  const fake = script("fake.mjs", `
    let input = ""; for await (const d of process.stdin) input += d;
    if (input === "hỏng") { console.error("chưa đăng nhập"); process.exit(3); }
    const a = process.argv; const flag = a.includes("--resume") ? "--resume" : "--session-id";
    console.log(JSON.stringify({ type: "result", result: input + " " + flag + " " + a[a.indexOf(flag) + 1] }));`);
  const opts = { agent: "claude", model: "m", timeoutMs: 20_000, bin: [process.execPath, fake] };
  const { text } = await ask({ turns: ["một", "hai"] }, opts);
  assert.match(text, /^hai --resume [0-9a-f-]{36}$/);
  await assert.rejects(ask({ turns: ["hỏng"] }, opts), /mã thoát 3\): chưa đăng nhập/);
  await assert.rejects(ask({ turns: ["x"] }, { ...opts, bin: [join(dir, "khong-co")] }), /không chạy được/);
});
