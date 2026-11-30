# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:** Mai Duy Anh
- **Lớp:** CNTT!
- **Link repository:** 
- **Hệ điều hành (Windows/macOS):** Window
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang 
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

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
1. Chạy mock API ở chế độ chậm bằng lệnh `npm run api:cham` (request có q bắt đầu bằng "noi" trễ 2,5 giây; request khác trễ 0,1 giây).
2. Dùng hook `src/ai/useProductSearch_ai.js` cho trang danh sách sản phẩm và mở `/products`.
3. Gõ "noi" vào ô tìm kiếm (`search-input`), chờ khoảng 500 ms để request `GET /api/products?q=noi&page=1&limit=15` được gửi đi.
4. Trong lúc request "noi" chưa trả về (trước 2,5 giây), xoá "noi" và gõ "dao", chờ khoảng 600 ms để request `GET /api/products?q=dao&page=1&limit=15` gửi đi và trả kết quả về.
5. Chờ thêm khoảng 2 giây để request "noi" trước đó hoàn tất.
```

Kết quả hiển thị:

```text
Ban đầu bảng hiển thị các sản phẩm chứa từ khoá "dao" (ví dụ: Dao thái thịt Nhật, Dao chặt xương...). Khoảng 2 giây sau, dù ô tìm kiếm và URL vẫn đang là "dao", danh sách tự động bị đổi thành các sản phẩm chứa từ khoá "noi" (ví dụ: Nồi inox, Nồi áp suất...).
```

Kết quả đúng:

```text
Danh sách phải luôn hiển thị các sản phẩm khớp với từ khoá mới nhất đang có trong ô tìm kiếm và URL là "dao", không bị kết quả trả về muộn của request "noi" ghi đè.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` gặp lỗi tranh chấp bất đồng bộ (race condition) vì không huỷ request cũ bằng `AbortController` khi tham số thay đổi và không bỏ qua response đã lỗi thời. Do request cũ (`q=noi`, trễ 2,5 giây) trả về sau request mới (`q=dao`, trễ 0,1 giây), lệnh `setData` và `setTotal` của request cũ vẫn thực thi và ghi đè lên dữ liệu đúng của request mới.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết hook `useProductSearch` hỗ trợ huỷ request cũ bằng `AbortController` và xử lý lỗi khi mạng chậm | Tạo hook trong `src/hooks/useProductSearch.js` dùng `AbortController`, truyền `signal` vào `api.get`, bỏ qua lỗi `ERR_CANCELED` trong `catch` và gọi `controller.abort()` trong cleanup của `useEffect` | Sửa | Giữ cơ chế `AbortController`, bổ sung thêm hàm `refetch` để nút "Thử lại" và thao tác xoá sản phẩm tải lại đúng `total` và danh sách trang hiện tại | Chạy `npm run api:cham`, gõ "noi" rồi đổi nhanh sang "dao": trong tab Network request `q=noi` bị cancel, danh sách chỉ hiển thị kết quả của `q=dao` |
| 2 | Thêm tìm kiếm debounce 450ms, bộ lọc danh mục/trạng thái, phân trang và đồng bộ URL cho trang danh sách | Cập nhật `src/pages/ProductList.jsx` dùng `useSearchParams`, `setTimeout` 450ms, phân trang 15 sản phẩm/trang và thêm route `/products` trong `src/App.jsx` | Giữ | Đáp ứng đầy đủ debounce 450ms, reset về trang 1 khi đổi lọc/tìm kiếm, hỗ trợ mở thẳng URL và nút Back/Forward của trình duyệt | Gõ liền "noi" chỉ phát sinh 1 request; mở thẳng `/products?q=dao&category=knife&status=active&page=2` và bấm Back/Forward hiển thị đúng ô lọc, số trang và dữ liệu |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng: gọi `.trim()` trước khi cập nhật URL và gửi API để tránh gửi request rỗng.
- Tham số `page` không hợp lệ trên URL (ví dụ `page=-3`, `page=abc`): chuẩn hoá về trang `1`.
- Giữ nguyên file `src/ai/useProductSearch_ai.js` không chỉnh sửa theo đúng yêu cầu đề bài.