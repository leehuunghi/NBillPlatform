// Đọc "link bí mật" của nhóm từ URL:
//   /<pin>              trang nhóm
//   /<pin>/superadmin   trang quản trị
//   /, /superadmin      bản deploy không đặt GROUP_PIN (như cũ)
const segments = () =>
  window.location.pathname
    .split('/')
    .map(part => decodeURIComponent(part))
    .filter(Boolean);

export const isSuperAdminPath = () => {
  const parts = segments();
  return parts[parts.length - 1] === 'superadmin';
};

export const groupPin = () => {
  const first = segments()[0];
  return first && first !== 'superadmin' ? first : '';
};

// Đường dẫn về trang nhóm, giữ nguyên PIN.
export const groupHomePath = () => (groupPin() ? `/${encodeURIComponent(groupPin())}` : '/');

export const pinHeaders = () => (groupPin() ? { 'x-group-pin': groupPin() } : {});
