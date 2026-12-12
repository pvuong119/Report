# Work Journal & Knowledge Base

Cuốn sổ công việc điện tử: nhật ký ngày, báo cáo tuần, dự án, backlog, tài liệu kỹ thuật và changelog.
HTML + CSS + JavaScript thuần, nội dung viết bằng Markdown. Không backend, không database, không API, không phí.

**Nguyên tắc:** một giao diện dùng chung, mỗi ngày chỉ thêm một file Markdown. JavaScript lo hiển thị, tìm kiếm, lọc, mục lục, in PDF.

## Xem trên máy
1. Cài [Node.js](https://nodejs.org) 18 trở lên (chỉ dùng cho công cụ tạo file và dựng danh mục).
2. Chạy `node tools/build.mjs` một lần để dựng danh mục `data/index.js`.
3. Mở `index.html` bằng trình duyệt (bấm đúp là được, không cần server).

## Mỗi ngày (3 bước)
```bash
node tools/new.mjs            # tạo reports/daily/YYYY-MM-DD.md từ mẫu và tự dựng lại danh mục
# ... điền nội dung vào file vừa tạo ...
node tools/build.mjs          # chạy lại sau khi sửa để cập nhật giao diện
git add . && git commit -m "report" && git push
```
Báo cáo ngày dùng 5 mục: Công việc đã hoàn thành, Công việc đang xử lý, Vấn đề tồn đọng, Giải pháp và kết quả, Tài liệu kỹ thuật.

## Các lệnh tạo file
| Lệnh | Việc |
|---|---|
| `node tools/new.mjs` | Báo cáo ngày hôm nay |
| `node tools/new.mjs daily 2026-12-13` | Báo cáo ngày khác |
| `node tools/new.mjs weekly` | Báo cáo tuần hiện tại (hoặc `weekly 2026-W51`) |
| `node tools/new.mjs project ten-du-an "Tên dự án"` | Dự án mới (`projects/ten-du-an.md`) |
| `node tools/new.mjs kb frontend ten-bai "Tiêu đề"` | Tài liệu kỹ thuật mới trong `knowledge/frontend/` |
| `node tools/new.mjs log "[fixed @du-an] nội dung"` | Thêm dòng vào `CHANGELOG.md` (loại: `added`, `fixed`, `improved`) |
| `node tools/build.mjs` | Dựng lại danh mục, in cảnh báo (thiếu ngày, sai đường dẫn ảnh, dự án chưa khai báo) |

## Front matter
Đầu mỗi file `.md` có thể khai báo thông tin để lọc:
```yaml
---
date: 2026-12-12              # báo cáo ngày (hoặc đặt tên file YYYY-MM-DD.md)
projects: [texas-glass-door]  # trùng tên file trong projects/
status: doing                 # done | doing | blocked; bỏ trống thì tự suy ra
tags: [shopify, blog]
resolved: ["Commercial Glass Doors"]   # đóng các tồn đọng có chứa cụm này
private: true                 # không đưa vào bản public
---
```

## Hoạt động của từng mục
- **Dashboard:** số liệu tuần, tồn đọng lâu nhất, tiến độ dự án, lịch hoạt động 17 tuần, hoạt động gần đây.
- **Daily / Weekly Report:** lọc theo thời gian, dự án, trạng thái, từ khóa. Tuần nào chưa có file thì tự gom từ báo cáo ngày. Trang tuần có phần "Rà soát tồn đọng" (phát sinh, đã giải quyết, còn tồn đọng cuối tuần).
- **Projects:** mỗi dự án một file `projects/<tên>.md`. Tiến độ tự tính từ danh sách `- [x]` / `- [ ]` trong file (hoặc đặt `progress: 60`). Ghi tiền tố `TGD:` đầu dòng tồn đọng để tự gán dự án (khai báo `alias: [TGD]`).
- **Backlog:** tự gom từ mục "Vấn đề tồn đọng". Tồn đọng được đóng khi một báo cáo sau đó ghi lại đúng dòng đó với `- [x]`, hoặc có `resolved: ["cụm từ"]` trong front matter. Có thể thêm mục tay trong `data/backlog.json` (`text`, `date`, `project`, `private`).
- **Knowledge Base:** `knowledge/<chuyên-mục>/<bài>.md`. Tên hiển thị chuyên mục khai báo trong `data/config.json`.
- **Changelog:** `CHANGELOG.md`, mỗi ngày một tiêu đề `## YYYY-MM-DD`, mỗi dòng `- [loại @dự-án] nội dung`.
- **Tìm kiếm:** ô trên cùng (phím `/` hoặc `Ctrl+K`), không phân biệt dấu tiếng Việt.
- **In / PDF:** nút "In / Xuất PDF" ở mỗi báo cáo, chọn "Save as PDF" trong hộp thoại in. Sidebar và nút được ẩn khi in.

## Cú pháp Markdown
Tiêu đề, danh sách, checklist, bảng, code block, ảnh, link, callout (`> [!NOTE]`, `TIP`, `WARNING`, `DANGER`) và timeline (khối code ngôn ngữ `timeline`, mỗi dòng `mốc | tiêu đề | ghi chú`). Mục lục tự tạo từ `##` và `###`. Ví dụ đầy đủ nằm trong trang Knowledge Base → Hướng dẫn → "Cú pháp Markdown được hỗ trợ".
Ảnh đặt trong `assets/images/`, dùng đường dẫn từ thư mục gốc: `![mô tả](assets/images/ten.png)`.

## Cấu trúc thư mục
```
index.html          giao diện duy nhất
assets/             css, js, images
reports/daily/      mỗi ngày một file YYYY-MM-DD.md
reports/weekly/     mỗi tuần một file YYYY-Www.md
projects/           mỗi dự án một file
knowledge/          chuyên mục/bài viết kỹ thuật
data/               config.json, backlog.json (nhập tay), index.js + index.json (sinh tự động)
templates/          daily.md, weekly.md, technical.md, project.md
tools/              new.mjs, build.mjs
CHANGELOG.md
```

## Bảo mật: đừng để thông tin nội bộ lộ ra công khai
Trang GitHub Pages **ai có link cũng xem được**. Hãy chọn một mức:

1. **Chỉ dùng trên máy (an toàn nhất).** Giữ repo **Private**, không bật Pages, mở `index.html` trên máy.
2. **Đưa lên Pages nhưng ẩn nội dung nhạy cảm.** Thêm `private: true` vào file nhạy cảm (số liệu quảng cáo, chi phí, cấu hình nội bộ). Workflow chạy `build.mjs --public` nên các mục này không nằm trong dữ liệu của trang, và file `.md` gốc không được xuất bản. Tuy nhiên `private: true` chỉ ẩn khỏi **trang**, file vẫn nằm trong repo.
3. **Không muốn file lên GitHub dù repo private:** đặt vào thư mục tên `_local/` (ví dụ `reports/daily/_local/2026-12-20.md`). Thư mục này nằm trong `.gitignore`, vẫn hiện khi bạn mở trang trên máy và tự coi là riêng tư.

Không bao giờ ghi mật khẩu, token, khóa API, số tài khoản vào file Markdown.
Pages cho repo Private thường cần gói GitHub trả phí; với gói miễn phí, hãy dùng mức 1.

## Đưa lên GitHub Pages
1. Tạo repo trên GitHub, rồi:
   ```bash
   git init && git add . && git commit -m "work journal"
   git branch -M main
   git remote add origin <địa-chỉ-repo>
   git push -u origin main
   ```
2. Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Mỗi lần push, workflow `.github/workflows/pages.yml` tự dựng danh mục bản public và xuất bản. Địa chỉ trang hiện ở tab **Actions** và trong Settings → Pages.

Các file `data/index.js` và `data/index.json` nằm trong `.gitignore` vì được sinh tự động. Clone repo về máy mới thì chạy `node tools/build.mjs` trước khi mở `index.html`.

## Lỗi thường gặp
- **Trang báo "Chưa có danh mục dữ liệu":** chạy `node tools/build.mjs`.
- **Báo cáo mới không hiện:** chạy lại `node tools/build.mjs` rồi tải lại trang.
- **Ảnh không hiện:** đường dẫn phải tính từ thư mục gốc (`assets/images/...`); `build.mjs` sẽ cảnh báo nếu không tìm thấy file.
- **Báo cáo không lên danh sách:** kiểm tra tên file `YYYY-MM-DD.md` (ngày) hoặc `YYYY-Www.md` (tuần), và cảnh báo khi chạy build.
