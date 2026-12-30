// Chạy bộ đề trên công cụ thật nên tốn hạn mức. Máy chỉ bắt lỗi rõ ràng, vẫn phải đọc bài in ra.
import { join } from "node:path";
import { parseArgs } from "node:util";
import { AGENTS, ask, findBin } from "./agents.mjs";
import { CASES, grade } from "./cases.mjs";

const { values: o } = parseArgs({ options: {
  agent: { type: "string", default: "claude" },
  model: { type: "string" },
  skill: { type: "string", default: join(import.meta.dirname, "..", "SKILL.md") },
  only: { type: "string" },
  repeat: { type: "string", default: "1" },
  parallel: { type: "string", default: "6" }, // mỗi tiến trình claude ăn khoảng 350 MB RAM
} });
if (!AGENTS[o.agent]) throw new Error(`--agent phải là ${Object.keys(AGENTS).join(", ")}`);
const model = o.model ?? AGENTS[o.agent].model;
const withSkill = o.skill !== "none";
const bin = findBin(o.agent);
const cases = CASES.filter((c) => !o.only || o.only.split(",").includes(c.id));
if (!cases.length) throw new Error(`không có đề nào tên ${o.only}`);

const jobs = cases.flatMap((c) => Array.from({ length: Number(o.repeat) }, () => c));
const results = [];
const queue = [...jobs.entries()];
await Promise.all(Array.from({ length: Number(o.parallel) }, async () => {
  for (let next; (next = queue.shift()); ) {
    const [i, c] = next;
    try {
      const answer = await ask(c, { agent: o.agent, model, skillFile: withSkill && o.skill, timeoutMs: 180_000, bin });
      const errors = grade(c, answer, withSkill);
      results[i] = { c, text: answer.text, errors, status: errors.length ? "TRƯỢT" : "đạt" };
    } catch (e) {
      results[i] = { c, text: "", errors: [e.message], status: "LỖI CHẠY" };
    }
  }
}));

for (const { c, text, errors, status } of results) console.log(`\n=== ${status}: ${c.id}${errors.map((e) => `\n  - ${e}`).join("")}\n${text}`);

const score = (rs) => `${rs.filter((r) => r.status === "đạt").length}/${rs.filter((r) => r.status !== "LỖI CHẠY").length}`;
console.log(`\n${o.agent}, ${model}, ${withSkill ? "có skill" : "không skill"}`);
for (const group of new Set(cases.map((c) => c.group))) console.log(`${group}: ${score(results.filter((r) => r.c.group === group))}`);
// Đề riêng chấm cách làm chỉ skill này có, nên không tính khi so bật với tắt.
console.log(`Đề chung: ${score(results.filter((r) => !r.c.own))}. Đề riêng của skill: ${score(results.filter((r) => r.c.own))}`);
const broken = results.filter((r) => r.status === "LỖI CHẠY").length;
if (broken) console.log(`${broken} lượt lỗi chạy, không tính vào điểm`);
process.exitCode = results.every((r) => r.status === "đạt") ? 0 : 1;
