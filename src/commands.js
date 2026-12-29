import { command } from './exclude.js';
import { tulisPesan } from './ai.js';
import { config } from './config.js';

export const isOwner = key =>
  key.fromMe || [key.remoteJid, key.remoteJidAlt, key.senderPn]
    .some(j => j && j.split('@')[0].split(':')[0] === config.ownerNumber);

// true kalau pesan itu command dan sudah diproses
export async function jalankan(sock, m, text) {
  const balas = t => sock.sendMessage(m.key.remoteJid, { text: t });
  const hasil = command(text);
  if (hasil) { await balas(hasil); return true; }

  // kirim 628xx isi | chat 628xx instruksi | forward 628xx (sambil reply pesan)
  const c = text.trim().match(/^(kirim|chat|forward)\s+(\+?\d[\d-]{7,18})(?:\s+([\s\S]+))?$/i);
  if (!c) return false;
  const aksi = c[1].toLowerCase();
  const nomor = c[2].replace(/\D/g, '').replace(/^0/, '62');
  const isi = c[3];
  try {
    const [cek] = (await sock.onWhatsApp(nomor)) || [];
    if (!cek?.exists) { await balas(`${nomor} ga ada di WhatsApp`); return true; }

    if (aksi === 'forward') {
      const ctx = m.message?.extendedTextMessage?.contextInfo;
      if (!ctx?.quotedMessage) { await balas('Reply dulu pesan yang mau di-forward'); return true; }
      await sock.sendMessage(cek.jid, {
        forward: {
          key: { remoteJid: m.key.remoteJid, id: ctx.stanzaId, fromMe: false },
          message: ctx.quotedMessage,
        },
      });
      await balas(`Ke-forward ke ${nomor}`);
    } else {
      if (!isi) { await balas('Isi pesannya mana?'); return true; }
      const pesan = aksi === 'chat' ? await tulisPesan(isi) : isi;
      await sock.sendMessage(cek.jid, { text: pesan });
      await balas(`Terkirim ke ${nomor}:\n${pesan}`);
    }
  } catch (e) {
    await balas(`Gagal: ${e.message}`);
  }
  return true;
}
