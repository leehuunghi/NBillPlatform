// Cấu hình riêng cho từng bản deploy (mỗi nhóm bạn 1 project Vercel).
// Đặt trong Vercel > Settings > Environment Variables, build lại là có hiệu lực:
//   VITE_GROUP_NAME   tên nhóm hiện ở header và ảnh tổng kết (vd. "Hội Đà Lạt")
//   VITE_GROUP_MARK   1-2 ký tự trên logo (mặc định: chữ cái đầu của tên nhóm)
//   VITE_APP_TITLE    tiêu đề tab trình duyệt (mặc định: "<tên nhóm> - Chia tiền nhóm")
// Không đặt gì thì giữ nguyên giao diện NBill cũ.
import { t } from './i18n.js';

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};
const clean = value => String(value || '').trim();

export const groupName = clean(env.VITE_GROUP_NAME) || t('common.brand');
export const groupMark =
  clean(env.VITE_GROUP_MARK) || (clean(env.VITE_GROUP_NAME) ? Array.from(groupName)[0].toUpperCase() : t('common.brandMark'));
