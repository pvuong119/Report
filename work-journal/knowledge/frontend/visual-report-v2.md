---
title: Hướng dẫn Visual Report V2
tags: [visual, demo]
visual: assets/visual/paired-report-demo.html
date: 2026-12-12
---
# Visual Report V2

> [!NOTE] Tất cả số liệu trong tài liệu này là giả lập để kiểm tra giao diện, không phải báo cáo công việc thật.

## Tổng quan

```kpi
{
  "title": "Kết quả minh họa",
  "items": [
    {
      "label": "Hoàn thành",
      "value": 12,
      "note": "Dữ liệu giả lập"
    },
    {
      "label": "Đang xử lý",
      "value": 4
    },
    {
      "label": "Tồn đọng",
      "value": 2
    }
  ]
}
```

```chart
{
  "title": "Phân bổ công việc",
  "type": "bar",
  "items": [
    {
      "label": "Frontend",
      "value": 6
    },
    {
      "label": "Backend",
      "value": 4
    },
    {
      "label": "Automation",
      "value": 5
    },
    {
      "label": "Research",
      "value": 3
    }
  ]
}
```

```chart
{
  "title": "Xu hướng minh họa",
  "type": "line",
  "items": [
    {
      "label": "T2",
      "value": 1
    },
    {
      "label": "T3",
      "value": 3
    },
    {
      "label": "T4",
      "value": 2
    },
    {
      "label": "T5",
      "value": 4
    }
  ]
}
```

```chart
{
  "title": "Cơ cấu minh họa",
  "type": "pie",
  "items": [
    {
      "label": "Frontend",
      "value": 6
    },
    {
      "label": "Backend",
      "value": 4
    }
  ]
}
```

```progress
{
  "title": "Tiến độ",
  "items": [
    {
      "label": "Website",
      "value": 85
    },
    {
      "label": "Automation",
      "value": 70
    }
  ]
}
```

```workflow
{
  "title": "Luồng hệ thống",
  "items": [
    "Markdown",
    "Node.js build",
    "GitHub Actions",
    "Website"
  ]
}
```

```mindmap
{
  "title": "Các nhóm công việc",
  "items": [
    "Dự án",
    "Frontend",
    "Backend",
    "Automation"
  ]
}
```

```details
{
  "label": "Chi tiết kỹ thuật",
  "text": "File nguồn, logic, kiểm thử và giới hạn được ghi tại đây."
}
```

```html-report
{
  "title": "Demo HTML tương tác",
  "src": "assets/visual/progress-demo.html"
}
```

## Cách sử dụng

Sao chép khối JSON phù hợp vào Markdown. Ảnh đặt trong assets/images; video MP4 hoặc WebM trong assets; báo cáo HTML tự chứa CSS và JS đặt trong assets/visual. Không sử dụng dữ liệu nhạy cảm trong assets vì workflow sao chép thư mục này vào bản public.

Gallery và before-after dùng items gồm src và label. Video dùng src. Dùng số thực tế có nguồn đối chiếu. Mindmap hiện hỗ trợ một nút trung tâm và danh sách nhánh cấp một.

## Hai chế độ hiển thị

Thêm trường `visual: assets/visual/ten-bao-cao.html` vào front matter của báo cáo Markdown và đặt HTML tương ứng trong assets/visual. Chạy build. Nút chuyển chế độ chỉ xuất hiện khi file tồn tại. HTML và Markdown là hai nội dung được biên tập riêng, không tự đồng bộ số liệu. Chỉ đặt HTML được phép công khai trong assets; GitHub Pages sao chép cả thư mục assets.
