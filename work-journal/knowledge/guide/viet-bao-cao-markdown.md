---
title: Cú pháp Markdown được hỗ trợ
tags: [hướng-dẫn, markdown]
updated: 2026-12-12
summary: Bảng cú pháp: tiêu đề, bảng, checklist, code, ảnh, timeline, callout và cách tạo mục lục.
---

Tài liệu này vừa là hướng dẫn vừa là bài kiểm tra: mọi thứ bên dưới đều được hiển thị thật bởi giao diện.

## Tiêu đề và mục lục
Dùng `##` và `###`. Mục lục ở cột bên phải (hoặc đầu trang trên điện thoại) tự tạo từ các tiêu đề này, không cần viết tay.

## Định dạng chữ
**In đậm**, *in nghiêng*, ~~gạch bỏ~~, `code ngắn` và [liên kết ngoài](https://example.com). Liên kết nội bộ dùng dạng `#/daily/2026-12-12`, ví dụ [báo cáo ngày 12/12](#/daily/2026-12-12).

## Danh sách và checklist
- Gạch đầu dòng cấp 1
  - Cấp 2
    - Cấp 3
1. Đánh số bước một
2. Đánh số bước hai

- [x] Việc đã xong
- [ ] Việc chưa xong

## Bảng
| Cột trái | Căn giữa | Căn phải |
|:---|:---:|---:|
| Dòng 1 | A | 1,000 |
| Dòng 2 | B | 22,500 |

## Code block
```js
// Thêm ngày mới chỉ cần file .md, không viết lại HTML
const today = new Date().toISOString().slice(0, 10);
console.log(`reports/daily/${today}.md`);
```

## Hình ảnh
Đặt ảnh trong `assets/images/` rồi dùng đường dẫn tính từ thư mục gốc:

```md
![Luồng làm việc](assets/images/sample-flow.svg)
```

![Luồng làm việc hằng ngày](assets/images/sample-flow.svg)

## Timeline
Khối code có ngôn ngữ `timeline`, mỗi dòng là `mốc | tiêu đề | ghi chú (tùy chọn)`:

```timeline
08:30 | Mở ca | Đọc lại tồn đọng hôm qua
10:00 | Sửa blog | Thêm fallback ảnh bài viết
15:30 | Publish | Kiểm tra trên bản nháp trước khi lên live
```

## Callout
> [!NOTE]
> Ghi chú thông thường.

> [!TIP]
> Mẹo làm nhanh.

> [!WARNING]
> Cảnh báo cần chú ý.

> [!DANGER]
> Việc không được làm.

## Front matter
Đầu mỗi file có thể khai báo thông tin để lọc:

```yaml
---
date: 2026-12-12
projects: [texas-glass-door]
status: doing        # done | doing | blocked (bỏ trống: tự suy ra)
tags: [shopify, blog]
resolved: ["Commercial Glass Doors"]   # đóng các tồn đọng có chứa cụm này
private: true        # không đưa vào bản public
---
```

## Đóng một tồn đọng
Có hai cách. Cách 1: ghi lại đúng dòng cũ trong mục "Vấn đề tồn đọng" của ngày sau, đổi thành `- [x]`. Cách 2: thêm cụm từ vào `resolved:` ở front matter của báo cáo ngày giải quyết.
