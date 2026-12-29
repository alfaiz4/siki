import 'dotenv/config';

export const config = {
  botNumber: (process.env.BOT_NUMBER || '').replace(/\D/g, ''),
  namaAI: process.env.NAMA_AI || 'Nara',
  namaBos: process.env.NAMA_BOS || 'bos gue',
  statusBos: process.env.STATUS_BOS || 'lagi ga bisa pegang HP',
  ownerNumber: (process.env.OWNER_NUMBER || process.env.BOT_NUMBER || '').replace(/\D/g, ''),
  creator: process.env.CREATOR || '@blabla',
  model: process.env.MODEL || 'gemini-3.8-flash',
  authDir: process.env.AUTH_DIR || './auth',
};

if (!config.botNumber || !process.env.GEMINI_API_KEY) {
  console.error('BOT_NUMBER dan GEMINI_API_KEY wajib diisi');
  process.exit(1);
}
