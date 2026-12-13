import { pinHeaders } from './access.js';

export class AccessDeniedError extends Error {}

export const loadData = () =>
  fetch('/api/load', { headers: pinHeaders() }).then(res => {
    if (res.status === 401) throw new AccessDeniedError('Sai link nhóm');
    if (!res.ok) throw new Error(`Load failed: ${res.status}`);
    return res.json();
  });

// 1 mutation atomic ở server: server luôn đọc bản dữ liệu MỚI NHẤT rồi mới
// áp dụng thay đổi (xem api/_dataMutations.js).
export const runDataAction = (action, payload, saveMeta) =>
  fetch('/api/data-action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...pinHeaders() },
    body: JSON.stringify({ action, payload, saveMeta }),
  }).then(async response => {
    const json = await response.json().catch(() => null);
    if (!response.ok || json?.success !== true) {
      throw new Error(json?.error || 'Không thể lưu dữ liệu');
    }
    return json.data;
  });

export const generateVietQr = body =>
  fetch('/api/vietqr', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...pinHeaders() },
    body: JSON.stringify(body),
  }).then(res => res.json());
