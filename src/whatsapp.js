import makeWASocket, { useMultiFileAuthState, DisconnectReason } from 'baileys';
import { config } from './config.js';
import { jawab } from './ai.js';
import { dikecualikan } from './exclude.js';
import { jalankan, isOwner } from './commands.js';

const tanyaPembuat = /(di(buat|bikin)\s*(oleh|sama)?\s*siapa|siapa\s*(yang\s*|yg\s*)?(buat|bikin)\s*(lu|lo|kamu|bot)|pembuat\s*(lu|lo|kamu|bot))/i;

export async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(config.authDir);
  const sock = makeWASocket({ auth: state });
  let diminta = false;

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && !diminta && !state.creds.registered) {
      diminta = true;
      try {
        console.log('KODE PAIRING:', await sock.requestPairingCode(config.botNumber));
      } catch (e) {
        console.error('Gagal minta kode:', e.message);
      }
    }
    if (connection === 'open') console.log('Bot aktif');
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        console.log('Logout. Hapus isi folder auth lalu deploy ulang.');
      } else {
        setTimeout(start, 5000);
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const m of messages) {
      const id = m.key.remoteJid;
      const pribadi = id?.endsWith('@s.whatsapp.net') || id?.endsWith('@lid');
      const text = m.message?.conversation || m.message?.extendedTextMessage?.text;
      // grup, status, dan channel diabaikan total
      if (!pribadi || !text) continue;
      if (isOwner(m.key) && await jalankan(sock, m, text)) continue;
      if (m.key.fromMe || dikecualikan(id, m.key.remoteJidAlt, m.key.senderPn)) continue;
      if (tanyaPembuat.test(text)) {
        await sock.sendMessage(id, { text: `halo bro, gua dibuat sama ${config.creator}` }, { quoted: m });
        continue;
      }
      try {
        const out = await jawab(id, text);
        if (out) await sock.sendMessage(id, { text: out }, { quoted: m });
      } catch (e) {
        console.error('Gagal balas:', e.message);
      }
    }
  });
}
