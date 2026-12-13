// Số liệu cho ảnh tổng kết "Gen Z" của nhóm. Thuần JS, không đụng DOM,
// để test được bằng node --test.
import { computeBalances } from './data.js';

const EPS = 0.5;

const maxBy = (items, score) =>
  items.reduce((best, item) => (best === null || score(item) > score(best) ? item : best), null);

export const buildGroupSummary = ({ members = [], expenses = [], payments = [], treasurerId = null }) => {
  const byId = new Map(members.map(m => [m.id, m]));
  const totalSpent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const dates = expenses.map(e => String(e.date || '').slice(0, 10)).filter(Boolean).sort();
  const activeIds = new Set();
  expenses.forEach(e => (e.splits || []).forEach(s => activeIds.add(s.memberId)));
  const headcount = activeIds.size || members.length;

  const paid = new Map();
  const share = new Map();
  const foodShare = new Map();
  const categoryTotals = new Map();
  expenses.forEach(e => {
    paid.set(e.payerId, (paid.get(e.payerId) || 0) + e.amount);
    (e.splits || []).forEach(s => {
      share.set(s.memberId, (share.get(s.memberId) || 0) + s.amount);
      if (e.category === 'food') foodShare.set(s.memberId, (foodShare.get(s.memberId) || 0) + s.amount);
    });
    const cat = e.category || 'other';
    categoryTotals.set(cat, (categoryTotals.get(cat) || 0) + e.amount);
  });

  const pick = (map, excludeTreasurer = false) => {
    const entries = [...map.entries()].filter(
      ([id, amount]) => amount > EPS && byId.has(id) && !(excludeTreasurer && id === treasurerId)
    );
    const best = maxBy(entries, ([, amount]) => amount);
    return best ? { member: byId.get(best[0]), amount: best[1] } : null;
  };

  const biggest = maxBy(expenses, e => e.amount);
  const topCategory = maxBy([...categoryTotals.entries()], ([, amount]) => amount);

  const balances = computeBalances({ members, expenses, payments, treasurerId });
  const stillOwing = members.filter(m => m.id !== treasurerId && (balances.get(m.id) || 0) < -EPS).length;

  return {
    totalSpent,
    expenseCount: expenses.length,
    headcount,
    perHead: headcount ? totalSpent / headcount : 0,
    firstDate: dates[0] || null,
    lastDate: dates[dates.length - 1] || null,
    topPayer: pick(paid),
    topSpender: pick(share),
    topEater: pick(foodShare),
    biggestExpense: biggest ? { note: biggest.note || '', amount: biggest.amount, category: biggest.category } : null,
    topCategory: topCategory ? { key: topCategory[0], amount: topCategory[1] } : null,
    stillOwing,
  };
};
