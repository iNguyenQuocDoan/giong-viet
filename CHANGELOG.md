# Thay đổi theo phiên bản

## 1.0.0 (2026-12-30)

Bản đầu tiên có đánh số.

Luật viết:

- Đầu file có bảng việc nào làm gì: sửa, viết lại, viết mới, nhận xét.
- Có thứ tự ưu tiên khi các luật đụng nhau. Dữ kiện và ý nghĩa đứng đầu.
- Tách lỗi khỏi sở thích. Cụm hay gặp trong văn AI không bị sửa nếu nằm trong bài bạn tự viết.
- Giữ thuật ngữ, điều kiện, ngoại lệ, chữ "có lẽ" và mức cảm xúc của bản gốc.
- Bạn nói chưa nhớ điều gì thì bài để chỗ trống, không viết thành "chưa có".
- Chỉ hỏi lại khi thiếu thứ làm cả bài đổi khác.

Giọng văn:

- Lưu được nhiều đoạn mẫu, chia nhóm cá nhân, công việc, học thuật.
- Bạn chỉnh cách viết thì skill theo ngay, rồi hỏi có lưu không. Bạn đồng ý mới ghi.

Kiểm thử:

- Bộ đề tăng từ 20 lên 49, thêm bài dài, nhiều lượt, yêu cầu xung đột, chuyển văn phong và nạp nhầm.
- Chạy được trên Claude Code, Codex và Gemini CLI, bật hoặc tắt skill.
- Không gọi qua shell nữa. Quá giờ thì dừng cả tiến trình con. JSON hỏng, hết hạn mức hay chưa đăng nhập được báo là lỗi chạy, không tính vào điểm.
- GitHub Actions chạy phần kiểm thử không gọi mô hình.
- `test.mjs` chuyển thành `test/run.mjs`, tham số đổi sang dạng `--agent`, `--model`, `--skill`.
