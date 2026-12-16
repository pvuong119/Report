---
title: Kho ý tưởng phát triển website TGD và UCO
private: true
visual: assets/visual/website-feature-ideas.html
tags: [ideas, shopify, product-research]
---

# Kho ý tưởng phát triển website

Ngày ghi nhận: 16/12/2026. 8 ý tưởng lưu trữ, chưa chuyển thành công việc. Chọn **Báo cáo trực quan (HTML)** để xem từng thẻ.

## Texas Glass Door

### 01. Find Your Perfect Door — Door Finder

- **Vấn đề:** Khách không biết mẫu cửa nào phù hợp với kích thước và nhu cầu của mình.
- **Cách khách sử dụng:** Chọn loại cửa → nhập kích thước → chọn hướng mở, vật liệu → xem cửa phù hợp → xem sản phẩm hoặc báo giá.
- **Kỹ thuật:** Liquid + JavaScript; đọc metafields kích thước, hướng mở, vật liệu và variant; lọc kết quả theo dữ liệu thật. Bản đầu chỉ tập trung cửa in-stock.
- **Dữ liệu cần:** Danh mục sản phẩm, kích thước thực và quy ước đo, hướng mở, tồn kho.
- **Giá trị kỳ vọng:** Giảm thời gian tìm cửa; dẫn khách đến sản phẩm phù hợp.
- **Khả thi sơ bộ:** Cao nếu dữ liệu đã chuẩn hóa
- **Kiểm chứng:** Thử một collection; đối chiếu từng kết quả với SKU và tồn kho; không cam kết cửa vừa opening chỉ từ số đo khách nhập.
- **CTA đề xuất:** Find matching doors
- **Trạng thái:** Ý tưởng lưu trữ, chưa triển khai.

### 02. See It on Your Home — Door Visualizer

- **Vấn đề:** Khách khó hình dung cửa mới trên mặt tiền nhà.
- **Cách khách sử dụng:** Tải ảnh mặt tiền → chọn mẫu cửa → di chuyển và thay đổi kích thước lớp ảnh → xem mô phỏng.
- **Kỹ thuật:** Prototype Canvas 2D hoặc lớp ảnh CSS, ảnh cửa tách nền; chỉnh vị trí, tỉ lệ và góc nhìn. Ưu tiên xử lý ảnh cục bộ trong trình duyệt.
- **Dữ liệu cần:** Ảnh cửa chính diện chất lượng tốt, ảnh nền minh họa, quy tắc quyền riêng tư.
- **Giá trị kỳ vọng:** Hỗ trợ lựa chọn kiểu cửa trước khi báo giá.
- **Khả thi sơ bộ:** Trung bình
- **Kiểm chứng:** Kiểm thử mobile, thao tác kéo/chỉnh, chất lượng ảnh; mô phỏng không thay thế đo đạc kỹ thuật.
- **CTA đề xuất:** Visualize your door
- **Trạng thái:** Ý tưởng lưu trữ, chưa triển khai.

### 03. Find Your Ideal Door — Door Selection Guide

- **Vấn đề:** Khách không hiểu sự khác nhau giữa Iron, Aluminum và Thermal Break.
- **Cách khách sử dụng:** Chọn nhu cầu như cách nhiệt, kiểu dáng, ngân sách → đọc đặc tính từng dòng → xem nhóm cửa đề xuất.
- **Kỹ thuật:** Trang hướng dẫn tương tác bằng Liquid/JS, bảng đặc tính lấy từ nội dung kỹ thuật được duyệt; dẫn link collection.
- **Dữ liệu cần:** Thông số vật liệu, cấu tạo, giá tham khảo và giới hạn kỹ thuật đã được xác nhận.
- **Giá trị kỳ vọng:** Giúp khách chọn dòng cửa phù hợp; hỗ trợ SEO nội dung và báo giá.
- **Khả thi sơ bộ:** Cao
- **Kiểm chứng:** Đối chiếu thông số với team kỹ thuật; không tự gán chỉ số cách nhiệt, độ bền hoặc hiệu suất.
- **CTA đề xuất:** Explore your options
- **Trạng thái:** Ý tưởng lưu trữ, chưa triển khai.

### 04. Project Gallery — Shop Real Installations

- **Vấn đề:** Khách muốn xem cửa đã lắp thực tế trước khi quyết định.
- **Cách khách sử dụng:** Chọn loại cửa hoặc khu vực → xem công trình → xem mẫu cửa liên quan → yêu cầu báo giá.
- **Kỹ thuật:** Shopify Metaobjects lưu ảnh, loại cửa, khu vực đã xác minh và product/collection references; tạo bộ lọc.
- **Dữ liệu cần:** Ảnh công trình thật có quyền sử dụng, thông tin sản phẩm và địa điểm được xác nhận.
- **Giá trị kỳ vọng:** Tăng độ tin cậy và hỗ trợ Local SEO.
- **Khả thi sơ bộ:** Cao nếu đủ ảnh thật
- **Kiểm chứng:** Thử vài công trình; kiểm tra liên kết và phân biệt ảnh thật với ảnh AI.
- **CTA đề xuất:** Explore real projects
- **Trạng thái:** Ý tưởng lưu trữ, chưa triển khai.

## USA Cabinets Outlet

### 05. Kitchen Budget Calculator — Ước tính ngân sách

- **Vấn đề:** Khách chưa biết chi phí tủ RTA cho căn bếp của mình.
- **Cách khách sử dụng:** Chọn layout mẫu → nhập kích thước → chọn dòng tủ → nhận khoảng giá tham khảo → yêu cầu thiết kế miễn phí.
- **Kỹ thuật:** Tạo BOM mẫu theo layout, liên kết SKU/variant và giá Shopify; tính subtotal, ghi rõ các chi phí chưa bao gồm. Không tự thiết kế bếp hoàn chỉnh từ kích thước.
- **Dữ liệu cần:** Layout mẫu đã duyệt, danh sách tủ, giá và chính sách phí.
- **Giá trị kỳ vọng:** Khách xác định ngân sách trước khi gửi yêu cầu báo giá.
- **Khả thi sơ bộ:** Trung bình
- **Kiểm chứng:** So sánh với báo giá mẫu đã duyệt; kiểm tra SKU thiếu, giá thay đổi và phạm vi chi phí.
- **CTA đề xuất:** Estimate my kitchen
- **Trạng thái:** Ý tưởng lưu trữ, chưa triển khai.

### 06. Cabinet Finder & Size Guide — Finder + Size Matrix

- **Vấn đề:** Khách cá nhân không biết SKU và khó tìm đúng kích thước.
- **Cách khách sử dụng:** Chọn màu → loại tủ → rộng/cao/sâu → xem bảng kích thước có thật, giá và tồn kho → chọn mua.
- **Kỹ thuật:** Metafields chuẩn hóa kích thước; JavaScript lọc và hiển thị bảng; tra variant ID thật, không tự ghép mã.
- **Dữ liệu cần:** Màu, loại, kích thước, SKU/variant, giá và tồn kho Shopify.
- **Giá trị kỳ vọng:** Giảm số lần mở trang sản phẩm; hỗ trợ khách tự mua.
- **Khả thi sơ bộ:** Cao nếu dữ liệu chuẩn
- **Kiểm chứng:** Thử một collection; đối chiếu kích thước, giá, tồn kho và trạng thái hết hàng; test mobile.
- **CTA đề xuất:** Find my cabinet
- **Trạng thái:** Ý tưởng lưu trữ, chưa triển khai.

### 07. Shop Your Quote — Quote to Cart

- **Vấn đề:** Khách đã có báo giá nhưng phải tìm từng tủ để mua.
- **Cách khách sử dụng:** Sales có danh sách SKU và số lượng → tạo link giỏ hàng → khách mở link, kiểm tra đơn → checkout.
- **Kỹ thuật:** Mapping SKU sang variant ID; Shopify cart permalink hoặc draft order khi cần giữ giá báo riêng. Kiểm tra chiết khấu và tồn kho trước khi gửi.
- **Dữ liệu cần:** Danh sách báo giá, variant ID, số lượng, điều kiện giá/chiết khấu.
- **Giá trị kỳ vọng:** Giảm thao tác đặt hàng sau báo giá.
- **Khả thi sơ bộ:** Cao–trung bình
- **Kiểm chứng:** Test báo giá mẫu; đối chiếu từng dòng, số lượng, tổng tiền; không thanh toán thật.
- **CTA đề xuất:** Shop your quote
- **Trạng thái:** Ý tưởng lưu trữ, chưa triển khai.

### 08. Shop the Look — Shop by Kitchen

- **Vấn đề:** Gallery ảnh AI đẹp nhưng khách không biết mua tủ tương tự ở đâu.
- **Cách khách sử dụng:** Xem ảnh bếp AI → bấm hotspot ở tủ trên, tủ dưới, pantry hoặc island → mở nhóm tủ tương tự → chọn kích thước.
- **Kỹ thuật:** Metaobjects lưu ảnh, tọa độ phần trăm hotspot, tên nhóm tủ và collection reference; Liquid/CSS/JS hiển thị điểm bấm responsive.
- **Dữ liệu cần:** Ảnh AI hiện có, nhóm sản phẩm tương đồng được kiểm tra; không cần bản thiết kế 3D hoặc SKU chính xác.
- **Giá trị kỳ vọng:** Biến gallery thành lối dẫn đến sản phẩm, không chỉ trưng bày.
- **Khả thi sơ bộ:** Cao
- **Kiểm chứng:** Thử 3 ảnh gallery; kiểm tra vị trí hotspot mobile, link và nhãn ảnh minh họa; không cam kết đúng SKU trong ảnh.
- **CTA đề xuất:** Shop similar cabinets
- **Trạng thái:** Ý tưởng lưu trữ, chưa triển khai.

## Nguyên tắc

- Không tính ý tưởng vào công việc hay tiến độ dự án.
- Chưa đặt deadline, chưa kiểm chứng hiệu quả.
- Chỉ chuyển thành công việc khi người phụ trách quyết định.
