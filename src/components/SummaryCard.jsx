import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import { buildGroupSummary } from '../lib/summary.js';
import { formatShortDate, formatVND } from '../lib/format.js';
import { groupName } from '../lib/groupConfig.js';
import { t } from '../lib/i18n.js';

// Ảnh tổng kết kiểu Gen Z (1080x1350, tỉ lệ post Instagram/Threads) vẽ thẳng
// bằng canvas từ dữ liệu của nhóm, nên mỗi bản deploy tự ra ảnh của nhóm mình.
const W = 1080;
const H = 1350;
const C = {
  ink: '#1E1B3A',
  soft: '#4B4770',
  brand: '#5B3FE0',
  canvas: '#F5F1FF',
  sun: '#FFE27A',
  mint: '#BFF0DA',
  rose: '#F0568C',
  white: '#FFFFFF',
};
const DISPLAY = '"Baloo 2", system-ui, sans-serif';
const BODY = 'Nunito, system-ui, sans-serif';

const roundRect = (ctx, x, y, w, h, r, fill) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
};

const fitText = (ctx, text, maxWidth) => {
  let value = String(text || '');
  if (ctx.measureText(value).width <= maxWidth) return value;
  while (value.length > 1 && ctx.measureText(`${value}…`).width > maxWidth) value = value.slice(0, -1);
  return `${value}…`;
};

const drawSummary = (ctx, s) => {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = C.canvas;
  ctx.fillRect(0, 0, W, H);

  // Mảng màu trang trí
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = C.sun;
  ctx.beginPath();
  ctx.arc(W - 90, 110, 170, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.mint;
  ctx.beginPath();
  ctx.arc(60, H - 80, 200, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.brand;
  ctx.font = `800 34px ${BODY}`;
  ctx.fillText(t('summary.kicker'), 72, 120);

  ctx.fillStyle = C.ink;
  // Tên nhóm dài thì thu nhỏ chữ (96px -> 52px) trước khi phải cắt "…".
  let titleSize = 96;
  ctx.font = `800 ${titleSize}px ${DISPLAY}`;
  while (titleSize > 52 && ctx.measureText(groupName).width > W - 144) {
    titleSize -= 4;
    ctx.font = `800 ${titleSize}px ${DISPLAY}`;
  }
  ctx.fillText(fitText(ctx, groupName, W - 144), 72, 220);

  const range =
    s.firstDate && s.lastDate
      ? s.firstDate === s.lastDate
        ? formatShortDate(s.firstDate)
        : `${formatShortDate(s.firstDate)} → ${formatShortDate(s.lastDate)}`
      : '';
  ctx.fillStyle = C.soft;
  ctx.font = `700 34px ${BODY}`;
  ctx.fillText(
    [range, t('common.peopleCount', { n: s.headcount }), t('common.expenseCount', { n: s.expenseCount })]
      .filter(Boolean)
      .join('  ·  '),
    72,
    278
  );

  // Ô tổng tiền
  ctx.save();
  ctx.translate(72, 320);
  ctx.rotate(-0.02);
  roundRect(ctx, 0, 10, W - 144, 250, 48, 'rgba(30,27,58,.18)');
  roundRect(ctx, 0, 0, W - 144, 250, 48, C.brand);
  ctx.fillStyle = C.white;
  ctx.font = `800 34px ${BODY}`;
  ctx.fillText(t('summary.totalLabel'), 48, 70);
  ctx.font = `800 120px ${DISPLAY}`;
  ctx.fillText(fitText(ctx, formatVND(s.totalSpent), W - 240), 44, 190);
  ctx.font = `700 30px ${BODY}`;
  ctx.fillText(t('summary.perHead', { amount: formatVND(Math.round(s.perHead)) }), 48, 232);
  ctx.restore();

  // Các "giải thưởng"
  const awards = [
    s.topPayer && { emoji: '💸', title: t('summary.topPayer'), who: s.topPayer.member.name, value: formatVND(s.topPayer.amount), bg: C.sun },
    s.topEater && { emoji: '🍜', title: t('summary.topEater'), who: s.topEater.member.name, value: formatVND(s.topEater.amount), bg: C.white },
    s.biggestExpense && {
      emoji: '🤯',
      title: t('summary.biggest'),
      who: s.biggestExpense.note || t(`categories.${s.biggestExpense.category || 'other'}`),
      value: formatVND(s.biggestExpense.amount),
      bg: C.mint,
    },
    s.topCategory && {
      emoji: '📊',
      title: t('summary.topCategory'),
      who: t(`categories.${s.topCategory.key}`),
      value: formatVND(s.topCategory.amount),
      bg: C.white,
    },
  ].filter(Boolean);

  let y = 620;
  awards.slice(0, 4).forEach(a => {
    roundRect(ctx, 72, y + 8, W - 144, 120, 36, 'rgba(30,27,58,.10)');
    roundRect(ctx, 72, y, W - 144, 120, 36, a.bg);
    ctx.font = `64px ${BODY}`;
    ctx.fillText(a.emoji, 104, y + 84);
    ctx.fillStyle = C.soft;
    ctx.font = `800 26px ${BODY}`;
    ctx.fillText(a.title, 200, y + 46);
    ctx.fillStyle = C.ink;
    ctx.font = `800 44px ${DISPLAY}`;
    ctx.fillText(fitText(ctx, a.who, 470), 200, y + 96);
    ctx.textAlign = 'right';
    ctx.font = `800 40px ${DISPLAY}`;
    ctx.fillText(a.value, W - 104, y + 82);
    ctx.textAlign = 'left';
    y += 140;
  });

  ctx.fillStyle = C.ink;
  ctx.font = `800 36px ${DISPLAY}`;
  ctx.fillText(
    s.expenseCount === 0
      ? t('summary.footerEmpty')
      : s.stillOwing > 0
        ? t('summary.footerOwing', { n: s.stillOwing })
        : t('summary.footerClean'),
    72,
    H - 70
  );
};

const toBlob = canvas => new Promise(resolve => canvas.toBlob(resolve, 'image/png'));

export default function SummaryCard({ data, treasurerId, onClose }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);
  const summary = useMemo(
    () => buildGroupSummary({ members: data.members, expenses: data.expenses, payments: data.payments, treasurerId }),
    [data, treasurerId]
  );

  useEffect(() => {
    let cancelled = false;
    const draw = () => {
      if (cancelled || !canvasRef.current) return;
      drawSummary(canvasRef.current.getContext('2d'), summary);
      setReady(true);
    };
    // Chờ font Baloo/Nunito tải xong rồi mới vẽ, không thì ảnh dùng font hệ thống.
    (document.fonts?.ready || Promise.resolve()).then(draw, draw);
    return () => {
      cancelled = true;
    };
  }, [summary]);

  const fileName = `tong-ket-${groupName}`.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();

  const download = async () => {
    const blob = await toBlob(canvasRef.current);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const share = async () => {
    const blob = await toBlob(canvasRef.current);
    if (!blob) return;
    const file = new File([blob], `${fileName}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: groupName });
        return;
      } catch (_error) {
        return; // người dùng tự hủy chia sẻ
      }
    }
    download();
  };

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-extrabold">{t('summary.title')}</h2>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="w-full rounded-[28px] shadow-chunk"
        aria-label={t('summary.title')}
      />
      <div className="flex gap-3">
        <button
          type="button"
          disabled={!ready}
          onClick={share}
          className="chunk-btn h-[52px] flex-1 bg-brand text-white disabled:opacity-60"
        >
          <Share2 size={18} strokeWidth={2.8} />
          {t('summary.share')}
        </button>
        <button type="button" disabled={!ready} onClick={download} className="chunk-btn h-[52px] flex-1 bg-white disabled:opacity-60">
          <Download size={18} strokeWidth={2.8} />
          {t('summary.download')}
        </button>
      </div>
      <button type="button" onClick={onClose} className="text-sm font-extrabold text-ink-soft">
        {t('common.closeAria')}
      </button>
    </div>
  );
}
