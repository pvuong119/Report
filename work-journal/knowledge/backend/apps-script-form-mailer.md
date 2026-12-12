---
title: Form website gửi mail qua Google Apps Script
tags: [apps-script, forms, zoho]
private: true
projects: [texas-glass-door]
updated: 2026-12-12
summary: Luồng gửi form của TGD qua Apps Script thay cho mail liên hệ mặc định của Shopify.
---

## Vì sao không dùng mail mặc định của Shopify
Mail từ Apps Script có bố cục gọn, dễ đọc, nên các form (Get Quote, Trade, ...) gửi về script thay vì form liên hệ thường.

## Luồng
```timeline
Khách | Điền form trên website
Theme | Gửi dữ liệu tới Web App của Apps Script
Apps Script | Kiểm tra dữ liệu, dựng mail
Zoho | Mail báo giá tới hộp thư nhận lead
```

## Việc còn lại
- [ ] Test submit thật form Trade (đã bỏ License/EIN ở theme và script bản 75).
- [ ] Thiết lập Script Property `TGD_V5_TURNSTILE_FORMS`.

> [!WARNING]
> Không ghi khóa hay mật khẩu vào file Markdown của repo này. Giữ chúng trong Script Properties.
