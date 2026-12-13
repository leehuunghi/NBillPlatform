import { timingSafeEqual } from 'node:crypto';

// "Link bí mật" của nhóm: mỗi bản deploy đặt GROUP_PIN (chỉ ở server, không
// nhúng vào bundle). Người trong nhóm vào bằng https://<domain>/<GROUP_PIN>;
// client gửi PIN đó qua header x-group-pin ở mọi lệnh gọi API dữ liệu.
// Không đặt GROUP_PIN thì mở như cũ (để bản deploy cũ không bị khóa).
export const GROUP_PIN_HEADER = 'x-group-pin';

export const isPinValid = (provided, expected = process.env.GROUP_PIN) => {
  const want = String(expected || '').trim();
  if (!want) return true;
  const got = Buffer.from(String(provided || '').trim());
  const ref = Buffer.from(want);
  return got.length === ref.length && timingSafeEqual(got, ref);
};

const headerOf = req => {
  const headers = req.headers || {};
  const value = typeof req.get === 'function' ? req.get(GROUP_PIN_HEADER) : headers[GROUP_PIN_HEADER];
  return Array.isArray(value) ? value[0] : value;
};

// Trả về true nếu được phép; nếu không thì đã tự trả 401.
export const requireGroupPin = (req, res) => {
  if (isPinValid(headerOf(req))) return true;
  res.status(401).json({ success: false, ok: false, error: 'Sai link nhóm' });
  return false;
};
