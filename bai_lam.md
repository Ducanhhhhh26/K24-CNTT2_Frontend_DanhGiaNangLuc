# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:**
- **Lớp:**
- **Link repository:**
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Khởi động API mock ở chế độ phản hồi chậm: npm run api:cham (ở chế độ này, request GET /api/products có từ khoá q bắt đầu bằng "tieu" sẽ bị trễ 2,5 giây, trong khi các request khác chỉ trễ 0,1 giây).
2. Khởi động ứng dụng frontend (npm run dev) và mở trang http://localhost:5173/products trên trình duyệt.
3. Tại ô tìm kiếm (data-testid="search-input"), nhập từ khoá "tieu".
4. Ngay lập tức sau đó (trong vòng dưới 2 giây, trước khi request "tieu" hoàn tất phản hồi), xoá từ khoá "tieu" và nhập từ khoá "khoa" (hoặc xoá hết ô tìm kiếm về rỗng).
```

Kết quả hiển thị:

```text
- Sau khoảng 0,1 giây: Request tìm kiếm với từ khoá "khoa" được gửi đi và phản hồi về trước. Danh sách sản phẩm cập nhật hiển thị các sách thuộc từ khoá "khoa".
- Sau khoảng 2,5 giây: Request tìm kiếm cũ với từ khoá "tieu" mới hoàn tất và trả về. Do hook useProductSearch_ai không huỷ request cũ, callback then() vẫn chạy và gọi setData(res.data.data) với kết quả của từ khoá "tieu", ghi đè lên kết quả đang hiển thị.
- Kết quả sai trên màn hình: Ô tìm kiếm đang hiển thị từ khoá "khoa", nhưng danh sách sản phẩm bên dưới lại hiển thị danh sách sách của từ khoá "tieu" (ví dụ: Tiểu thuyết Mùa Gió Chướng, Tiểu thuyết Phố Cũ...).
```

Kết quả đúng:

```text
- Danh sách sản phẩm hiển thị trên bảng phải luôn khớp chính xác với từ khoá hiện tại trong ô tìm kiếm ("khoa").
- Khi từ khoá hoặc tham số thay đổi, request cũ đang chờ ("tieu") phải bị huỷ bỏ (abort) ngay lập tức bằng AbortController, không được phép thực thi callback cập nhật state và không được ghi đè lên kết quả của request mới hơn.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch` trong file `src/ai/useProductSearch_ai.js` bị lỗi Race Condition (tranh chấp kết quả phản hồi bất đồng bộ). Hook này không sử dụng `AbortController` để huỷ bỏ request cũ khi các tham số (`params.q`, `params.category`, `params.status`, `params.page`) thay đổi, đồng thời cũng không có cờ (flag) kiểm tra tính hợp lệ của request trước khi cập nhật state. Do đó, khi một request cũ bị trễ mạng và phản hồi sau một request mới, kết quả của request cũ sẽ ghi đè lên state của request mới, dẫn đến dữ liệu hiển thị không ăn khớp với từ khoá/bộ lọc hiện tại trên giao diện.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook useDebounce bằng React hook chuẩn để trì hoãn cập nhật giá trị 500ms khi gõ ô search-input | Tạo file `src/hooks/useDebounce.js` dùng `useState` lưu `debouncedValue`, `useEffect` chạy `setTimeout` với delay 500ms và return `clearTimeout` dọn dẹp timer. | Giữ | Triển khai ngắn gọn, đúng chuẩn React chỉ dùng `useState` và `useEffect` không cần cài thư viện ngoài, dọn dẹp timer đúng cách tránh rò rỉ bộ nhớ. | Gõ liên tiếp "tieu" vào ô tìm kiếm, quan sát Network tab trên DevTools thấy chỉ có đúng 1 request được gửi đi sau khi ngừng gõ 500ms, không spam request. |
| 2 | Khắc phục race condition trong useProductSearch bằng AbortController và đồng bộ URL qua searchParams | Viết `src/hooks/useProductSearch.js` dùng `new AbortController()`, gắn `signal` vào axios, gọi `controller.abort()` trong cleanup của `useEffect`; đồng bộ `useSearchParams` trong `ProductListPage.jsx`. | Sửa | Đoạn mã mẫu ban đầu của AI dùng `limit = 10` (trong khi đề bài yêu cầu `limit = 8`), và chỉ trả về biến `data` thay vì `products`. Đã sửa lại mặc định `limit = 8`, trả về cả `products` và alias `data`, đồng thời bắt lỗi `axios.isCancel(err)` để không gán nhầm thông báo lỗi vào `error` state khi request bị huỷ. | Chạy thử nghiệm với `npm run api:cham`: nhập "tieu" rồi đổi ngay sang "khoa", request "tieu" hiển thị trạng thái `canceled` trên Network tab, danh sách hiển thị đúng kết quả của "khoa". Kiểm tra phân trang hiển thị chuẩn dạng `1 / 15` với 8 sản phẩm/trang. |

## Ghi chú (không tính điểm)

Các trường hợp biên đã được xử lý và ghi nhận:
1. **Từ khoá tìm kiếm chỉ có khoảng trắng** (ví dụ `"   "`):
   - Đã xử lý bằng phương thức `.trim()` trước khi kiểm tra và gửi tham số lên URL/API. Nếu sau khi trim chuỗi rỗng, hệ thống sẽ xoá param `q` khỏi URL và không gửi tham số `q` lên API, tránh việc tìm kiếm khoảng trắng vô nghĩa.
2. **Số trang trên URL không hợp lệ** (ví dụ `page=-3`, `page=abc`, `page=0`):
   - Khi đọc từ URL, hệ thống phân tích `parseInt(rawPage, 10)`. Nếu không phải số nguyên dương hợp lệ (`!Number.isInteger(rawPage) || rawPage < 1`), giá trị trang được tự động chuẩn hoá về `page = 1`.
3. **Số trang vượt quá tổng số trang thực tế** (ví dụ `page=999`):
   - Sau khi API tải dữ liệu và tính được `totalPages = Math.max(1, Math.ceil(total / 8))`, nếu `page > totalPages` (với điều kiện `total > 0`), hệ thống sẽ tự động chuyển hướng URL và giao diện về trang cuối hợp lệ (`totalPages`), giúp người dùng không bị kẹt ở trang trống.
4. **Chuẩn hoá định dạng SKU và trạng thái phát hành trong form**:
   - Biểu thức chính quy kiểm tra SKU được cập nhật thành `/^[A-Z]{2}-\d{5}$/` khớp 100% với yêu cầu đề bài (2 chữ in hoa, gạch ngang, 5 chữ số) và mock API.
   - Nhãn lựa chọn trạng thái trong form và bộ lọc được đồng nhất thành "Đang phát hành" (`active`) và "Ngừng phát hành" (`inactive`).
