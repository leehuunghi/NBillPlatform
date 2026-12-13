# NBill - chia tiền nhóm bạn

Web app mobile-first cho 1 nhóm bạn (mặc định 10 người). Không có đăng nhập:
mỗi người chọn profile của mình ở lần đầu, máy nhớ bằng `localStorage`.

## Chạy local

```bash
make local        # hoặc: npm install && npm run dev:all
npm test          # test logic server (quyền sửa, số dư)
```

Trang nhóm: `/`. Trang quản trị (admin xem/sửa mọi khoản chi, ghi nhận thanh toán,
cấu hình tài khoản nhận tiền): `/superadmin`.

> Khi chạy local, nếu môi trường có sẵn `GITHUB_TOKEN` thì server sẽ ghi dữ liệu
> lên GitHub thay vì `src/data.json`. Bỏ biến này đi nếu chỉ muốn thử cục bộ.

## Dữ liệu: `src/data.json`

Khai báo 10 thành viên (xem mẫu ở `src/data.sample.json`):

```json
{ "id": 1, "name": "Nghị", "avatar": "/avatars/nghi.jpg", "isTreasurer": true }
```

- `avatar`: ảnh đặt trong `public/avatars/` (hoặc URL). Thiếu ảnh thì hiện chữ cái đầu.
- `isTreasurer: true` cho đúng 1 người: đó là admin, người ứng tiền và nhận QR trả nợ.
- Tài khoản nhận tiền: `treasurerBankBin`, `treasurerAccountNo`, `treasurerAccountName`
  (cũng sửa được ở `/superadmin`). Tạo QR cần `VIETQR_CLIENT_ID` / `VIETQR_API_KEY` trong `.env`.

## Quyền hạn (không phải bảo mật thật)

- Mọi thành viên thêm được khoản chi và chỉ sửa/xóa được khoản do mình tạo (`createdBy`).
- `/superadmin` sửa/xóa mọi khoản chi và ghi nhận thanh toán.
- Server kiểm tra `actorId`/`asAdmin` do client gửi lên, chỉ để chống bấm nhầm trong nhóm tin nhau.

## Text giao diện

Toàn bộ chữ nằm ở `src/locales/vi.json` (dùng `{tên}` cho chỗ app tự điền).

## Nhiều nhóm bạn, mỗi nhóm 1 bản deploy

Cùng một code, mỗi nhóm là 1 project Vercel riêng trỏ vào repo này. Dữ liệu của
nhóm nằm ở nhánh riêng `data/<tên-nhóm>` (chỉ có `src/data.json`), nên commit
dữ liệu không lẫn vào nhánh code.

1. Soạn `data.json` cho nhóm (theo `src/data.sample.json`, `expenses`/`payments` rỗng).
2. `scripts/create-data-branch.sh <tên-nhóm> path/to/data.json` rồi `git push origin data/<tên-nhóm>`.
3. Tạo project Vercel mới từ repo này, nhánh production là nhánh code, với biến môi trường:

| Biến | Ví dụ | Ghi chú |
| --- | --- | --- |
| `GROUP_PIN` | `hoi-da-lat-7f3k9q` | Link bí mật: nhóm vào bằng `https://<domain>/<GROUP_PIN>`, admin ở `/<GROUP_PIN>/superadmin`. Không đặt thì mở như cũ |
| `GROUP_SLUG` | `hoi-da-lat` | Server đọc/ghi nhánh `data/hoi-da-lat` (hoặc đặt thẳng `GITHUB_REPO_BRANCH`) |
| `VITE_GROUP_NAME` | `Hội Đà Lạt` | Tên trên header và ảnh tổng kết |
| `VITE_APP_TITLE` | `Hội Đà Lạt - Chia tiền` | Tùy chọn, mặc định `<tên nhóm> - Chia tiền nhóm` |
| `VITE_GROUP_MARK` | `ĐL` | Tùy chọn, chữ trên logo |
| `GITHUB_TOKEN`, `GITHUB_REPO_OWNER`, `GITHUB_REPO_NAME` | | Như bản cũ |
| `VIETQR_CLIENT_ID`, `VIETQR_API_KEY` | | Dùng lại key VietQR hiện có |

Biến `VITE_*` được nhúng lúc build: đổi xong phải redeploy. `GROUP_PIN` chỉ nằm ở server:
API dữ liệu trả 401 nếu thiếu/sai PIN, nên vào thẳng domain sẽ thấy báo link không đúng.
Đây là "link bí mật", không phải đăng nhập: ai có link là vào được, và dữ liệu vẫn
đọc được trên GitHub nếu repo còn public.

Nút **Tổng kết** (✨ trên header) vẽ ảnh recap 1080x1350 từ dữ liệu của chính nhóm
đó, có nút chia sẻ/tải PNG.
