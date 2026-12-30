# giong-viet: skill viết tiếng Việt tự nhiên cho Claude Code, Codex, Cursor

Skill giúp AI viết tiếng Việt theo ý và giọng của bạn, bớt giọng văn AI khô cứng. Dùng cho bài đăng, bài luận, thư, email, báo cáo.

*An agent skill for natural Vietnamese writing in Claude Code, Codex, Cursor and other tools. It works from your own ideas and voice instead of humanizing generic AI text.*

Skill không cố làm cho văn trông giống người viết. Nó viết từ chuyện và ý kiến bạn đưa, giữ cách nói của bạn, rồi soát lại để cắt câu thừa. Toàn bộ luật nằm trong một file [SKILL.md](SKILL.md) ngắn, dễ đọc và dễ sửa.

## Cài đặt

Lệnh này cài được cho Claude Code, Codex, Cursor, Gemini CLI, OpenCode và nhiều công cụ khác, cần có Node:

```bash
npx skills add iNguyenQuocDoan/giong-viet -g
```

Chỉ dùng Claude Code thì clone cũng được:

```bash
git clone https://github.com/iNguyenQuocDoan/giong-viet ~/.claude/skills/giong-viet
```

ChatGPT, Gemini hay trang chat khác: chép toàn bộ [SKILL.md](SKILL.md) dán vào đầu cuộc trò chuyện, rồi nhờ viết.

Đã chạy thử trên Claude Code (Opus, Sonnet) và Codex, xem [kết quả](#kết-quả-thử). Các công cụ còn lại mới chỉ thử bước cài.

Có thêm skill [viet-style](https://github.com/sefxvn16/viet-style) thì dấu câu và thể thức chặt hơn. Skill đó có giấy phép riêng (CC BY-NC 4.0).

## Cách dùng

Nhờ viết như bình thường, skill tự nạp. Gõ vội vài dòng như đang kể cho bạn bè, sai chính tả cũng được:

> viết bài đăng fb: tuần trước demo đồ án app đứng, lỗi null chỗ load danh sách, code đó AI viết, ngồi đọc 2 tiếng mới hiểu. vẫn dùng AI nhưng cái gì đem nộp thì phải đọc hết

Nếu bạn chỉ đưa chủ đề, skill chưa viết ngay mà xin bạn một chuyện thật hoặc một ý kiến. Thiếu chi tiết thì nó để `[chỗ trống]` cho bạn điền. Ít dữ kiện thì bài ngắn, không đệm cho đủ chữ.

Từ mấy dòng trên, skill viết:

> Tuần trước demo đồ án, app đứng ngay chỗ load danh sách, lỗi null.
>
> Đoạn đó AI viết, mình ngồi đọc hai tiếng mới hiểu nó chạy kiểu gì.
>
> Vẫn dùng AI, nhưng cái gì đem nộp thì phải đọc hết.

### Lưu giọng của bạn

Dán vài đoạn bạn tự viết vào file ghi chú chung của công cụ (`~/.claude/CLAUDE.md` với Claude Code, `~/.codex/AGENTS.md` với Codex, `~/.gemini/GEMINI.md` với Gemini CLI) thì khỏi phải đưa lại mỗi lần. Có nhóm nào thì ghi nhóm đó:

```
## Giọng viết của tôi, dùng khi viết bài đứng tên tôi

Cá nhân:
- "Bữa trước dẫn thằng Bi ra Đầm Sen, tui mua hai ly nước mía, ngồi ghế đá dòm nó chạy. Mệt mà vui."

Công việc:
- "Em gửi chị bảng giá quý 4. Phần vận chuyển em tách riêng ở trang 2 để chị dễ so."
- Không dùng "Trân trọng".

Học thuật:
- "Nghiên cứu khảo sát 60 hộ trồng lúa tại Vĩnh Thạnh."
```

Skill chỉ học cách nói trong đoạn mẫu, không lấy chuyện trong đó sang bài mới. Bạn chỉnh cách viết giữa chừng, như "đừng ghi Trân trọng nữa", thì nó làm theo rồi hỏi có lưu cho lần sau không. Bạn đồng ý nó mới ghi vào file.

## Kết quả thử

Cùng 49 đề, mỗi đề chạy một lần, ngày 30/12/2026. Bảng tính 46 đề chung, bỏ 3 đề chấm cách làm chỉ skill này có.

| | Không skill | Bản cũ `4ae67de` | Bản 1.0.0 |
|---|---|---|---|
| Claude Code, Sonnet | 24/46 | 38/46 | 44/46 |
| Claude Code, Opus | chưa chạy | chưa chạy | 46/46 |
| Codex, gpt-6.3-astra | 29/46 | 33/46 | 36/46 |

Đọc bảng này cần nhớ:

- Bộ đề do người viết skill soạn, và luật mới được chỉnh theo chính các đề này. Điểm trên bài của bạn có thể thấp hơn.
- Mỗi đề chạy một lần nên điểm lên xuống vài đề giữa các lượt.
- Trên Codex, 6 trong 10 đề trượt là do Codex không nạp skill, hoặc nạp khi không cần.
- Máy chỉ bắt lỗi rõ ràng. Bài được chấm đạt vẫn có thể thêm thắt.

Toàn bộ bài viết ra nằm trong [benchmark](benchmark).

## Hạn chế

- Đôi khi vẫn thêm chi tiết bạn không đưa, như "2 tiếng" thành "gần 2 tiếng", hoặc làm rơi chữ "có lẽ". Đọc lại trước khi đăng.
- Codex hay bỏ qua skill với việc ngắn như rút gọn một đoạn, và khi bạn chỉ đưa chủ đề kèm câu "trả bài luôn". Gõ `$giong-viet` trong lời nhờ để gọi thẳng.
- Gemini CLI chưa thử với mô hình thật. Phần nối của bộ thử mới chạy với máy chủ giả.
- Không bảo đảm qua được công cụ dò AI.

## Phát triển

Sửa luật trong `SKILL.md` rồi chạy bộ đề. Cần Node 20.11 trở lên và công cụ đã đăng nhập. Lệnh này gọi mô hình thật nên tốn hạn mức:

```bash
node test/run.mjs                                  # Claude Code, Sonnet
node test/run.mjs --model opus
node test/run.mjs --agent codex --skill none       # tắt skill để so
node test/run.mjs --only "kể chuyện,rút gọn" --repeat 4
```

`--agent` nhận `claude`, `codex`, `gemini`. Công cụ không nằm trong PATH thì đặt `CLAUDE_BIN`, `CODEX_BIN` hoặc `GEMINI_BIN` trỏ tới file chạy. Đề nằm trong `test/cases.mjs`.

Phần kiểm thử không gọi mô hình, cũng là phần GitHub Actions chạy:

```bash
node --test test/unit.test.mjs
```

Thay đổi từng bản ghi trong [CHANGELOG.md](CHANGELOG.md).

## Tham khảo

- [viet-nhu-nguoi](https://github.com/anhnx000/viet-nhu-nguoi) (MIT): luật giữ nguyên tin nhắn thân mật và luật đưa lời xin lên đầu thư, viết lại bằng lời của skill này.
- [vietnamizer](https://github.com/finolabs/vietnamizer) (MIT): ý tưởng lưu giọng riêng của người dùng.
- [viet-style](https://github.com/sefxvn16/viet-style) (CC BY-NC 4.0): dùng kèm cho dấu câu và thể thức, không chép nội dung vào đây.

## Giấy phép

[MIT](LICENSE)
