# giong-viet: skill viết tiếng Việt tự nhiên cho Claude Code

Skill giúp Claude viết tiếng Việt theo ý và giọng của bạn, bớt giọng văn AI khô cứng. Dùng cho bài đăng, bài luận, thư, email, báo cáo.

*A Claude Code skill for natural Vietnamese writing. It works from your own ideas and voice instead of humanizing generic AI text.*

Skill không cố làm cho văn trông giống người viết. Nó viết từ chuyện và ý kiến bạn đưa, giữ cách nói của bạn, rồi soát lại để cắt câu thừa. Toàn bộ luật nằm trong một file [SKILL.md](SKILL.md) ngắn, dễ đọc và dễ sửa.

## Cài đặt

```bash
git clone https://github.com/iNguyenQuocDoan/giong-viet ~/.claude/skills/giong-viet
```

Dấu câu và thể thức do skill [viet-style](https://github.com/sefxvn16/viet-style) lo, nên cài thêm skill đó. viet-style có giấy phép riêng (CC BY-NC 4.0).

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

## Hạn chế

- Đôi khi vẫn thêm chi tiết bạn không đưa. Đọc lại trước khi đăng.
- Chưa thử với bài học thuật dài.
- Không bảo đảm qua được công cụ dò AI.

## Phát triển

Sửa luật trong `SKILL.md` rồi chạy bộ đề thử, cần Node 20.11 trở lên và Claude Code đã đăng nhập:

```bash
node test.mjs          # mặc định dùng sonnet
node test.mjs opus
```

Máy chỉ bắt được lỗi rõ ràng, nên vẫn phải đọc các bài in ra.

Vài luật (xưng hô, văn dịch, câu vụn, sửa nhẹ bài tự viết) học từ [viet-nhu-nguoi](https://github.com/anhnx000/viet-nhu-nguoi). Skill đó rộng hơn, có cả slide, tin nhắn và công cụ quét.

## Giấy phép

[MIT](LICENSE)
