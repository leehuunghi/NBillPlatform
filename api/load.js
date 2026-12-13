import { readAppData } from './_utils.js';
import { requireGroupPin } from './_access.js';

export default async function handler(req, res) {
  if (!requireGroupPin(req, res)) return;
  try {
    const data = await readAppData();
    res.status(200).json(data);
  } catch (_error) {
    res.status(200).json({
      members: [],
      expenses: [],
      payments: [],
      treasurerAccount: '',
      treasurerBankBin: '',
      treasurerAccountNo: '',
      treasurerAccountName: '',
      qrCache: {},
      nextMemberId: 1,
    });
  }
}
