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

Đã chạy thử trên Claude Code (Opus, Sonnet) và Codex. Các công cụ còn lại mới chỉ thử bước cài.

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

Dán một đoạn bạn tự viết vào file ghi chú chung của công cụ (`~/.claude/CLAUDE.md` với Claude Code, `~/.codex/AGENTS.md` với Codex) thì khỏi phải đưa lại mỗi lần:

```
Mẫu giọng viết của tôi, dùng khi viết bài đứng tên tôi: "Bữa trước dẫn thằng Bi ra Đầm Sen, tui mua hai ly nước mía, ngồi ghế đá dòm nó chạy. Mệt mà vui."
```

Skill chỉ học cách nói trong đoạn mẫu, không lấy chuyện trong đó sang bài mới.

## Hạn chế

- Đôi khi vẫn thêm chi tiết bạn không đưa, như "quạt vẫn chạy" thành "quạt vẫn chạy ro ro". Đọc lại trước khi đăng.
- Trên Codex, chỉ đưa chủ đề kèm câu "trả bài luôn" thì nó vẫn viết và tự bịa chuyện. Bỏ câu đó đi thì nó hỏi lại đúng.
- Chưa thử với bài học thuật dài.
- Không bảo đảm qua được công cụ dò AI.

## Phát triển

Sửa luật trong `SKILL.md` rồi chạy bộ đề thử, cần Node 20.11 trở lên và Claude Code đã đăng nhập:

```bash
node test.mjs          # mặc định dùng sonnet
node test.mjs opus
node test.mjs sonnet none   # không cài skill, để so
```

Máy chỉ bắt được lỗi rõ ràng, nên vẫn phải đọc các bài in ra.

## Tham khảo

Luật giữ nguyên tin nhắn thân mật và luật đưa lời xin lên đầu thư học từ [viet-nhu-nguoi](https://github.com/anhnx000/viet-nhu-nguoi) (MIT), viết lại bằng lời của skill này.

## Giấy phép

[MIT](LICENSE)
