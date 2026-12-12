---
title: Ảnh bài viết blog có fallback (Shopify)
tags: [shopify, liquid, blog]
projects: [texas-glass-door]
updated: 2026-12-12
summary: Cách snippet chọn ảnh cho card bài viết khi bài không có ảnh đại diện.
---

## Vấn đề
Trang `/blogs/news` có 10 bài đã publish nhưng không có ảnh đại diện. Ô ảnh trống làm card bị bóp chữ và lệch hàng.

## Cách xử lý
Snippet `snippets/tgd-article-img.liquid` chọn ảnh theo thứ tự:

1. Ảnh đại diện của bài (`article.image`).
2. Ảnh `<img>` đầu tiên trong nội dung bài (bỏ qua ảnh `data:`).
3. Khung xanh có logo cửa và chữ "Texas Glass Door".

Dùng trong `sections/main-blog.liquid`:

```liquid
{%- render 'tgd-article-img', article: article, width: 700, loading: 'lazy' -%}
```

## Tham số
| Tham số | Ý nghĩa |
|---|---|
| `article` | Bài viết cần lấy ảnh |
| `width` | Chiều rộng ảnh yêu cầu |
| `loading` | `eager` cho ảnh đầu trang, `lazy` cho phần còn lại |
| `itemprop` | Thuộc tính schema cho ảnh card |

> [!TIP]
> Cách bền nhất vẫn là gán ảnh đại diện cho từng bài trong Shopify admin. Fallback chỉ để trang không bị vỡ layout.

## Kiểm tra
- [x] Xem bản nháp bằng screenshot trước khi publish.
- [x] Hero dùng `loading: eager`, card dùng `lazy`.
- [ ] Gán ảnh đại diện cho bài "Commercial Glass Doors Explained".
