import { kirim } from '../lib/bantuan.js';

export const GET = () => kirim({
  giphy: (process.env.GIPHY_API_KEY || '').trim(),
  klipy: (process.env.KLIPY_API_KEY || '').trim(),
});