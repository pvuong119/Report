---
title: Tránh lỗi lưu schema trong Theme editor
tags: [shopify, liquid, schema]
updated: 2026-12-12
summary: Checklist trước khi gửi code section để Theme editor không báo lỗi khi lưu.
---

## Checklist trước khi lưu
- [ ] Tên block trong schema tối đa 25 ký tự.
- [ ] Mỗi `type` của block là duy nhất trong section.
- [ ] Mỗi setting có `id` duy nhất, đúng kiểu (`image_picker`, `richtext`, `url`, ...).
- [ ] JSON schema hợp lệ: không dấu phẩy thừa, không comment.
- [ ] `<style>` đặt trước HTML để nội dung không hiện thô trước khi CSS tải xong.

## Mẫu schema gọn
```liquid
{% schema %}
{
  "name": "Hero",
  "settings": [
    { "type": "image_picker", "id": "image", "label": "Ảnh nền" },
    { "type": "text", "id": "heading", "label": "Tiêu đề" }
  ],
  "blocks": [
    { "type": "cta", "name": "Nút kêu gọi", "settings": [
      { "type": "text", "id": "label", "label": "Chữ trên nút" },
      { "type": "url", "id": "link", "label": "Liên kết" }
    ] }
  ],
  "presets": [{ "name": "Hero" }]
}
{% endschema %}
```

> [!WARNING]
> Lỗi thường gặp nhất là tên block quá dài. Đếm ký tự trước khi gửi.
