import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { config } from './config.js';

const file = `${config.authDir}/exclude.json`;
let list = new Set();
try { list = new Set(JSON.parse(readFileSync(file, 'utf8'))); } catch {}

function simpan() {
  mkdirSync(config.authDir, { recursive: true });
  writeFileSync(file, JSON.stringify([...list]));
}

const rapikan = n => n.replace(/\D/g, '').replace(/^0/, '62');

export const dikecualikan = (...jids) =>
  jids.some(j => j && list.has(j.split('@')[0].split(':')[0]));

// balikin teks balasan kalau itu command, selain itu null
export function command(text) {
  if (/^daftar nonaktif$/i.test(text.trim())) {
    return list.size ? `Nonaktif:\n${[...list].join('\n')}` : 'Belum ada yang dinonaktifin.';
  }
  const m = text.trim().match(/^(nonaktif|aktif)\s+(\+?[\d\s-]{8,20})$/i);
  if (!m) return null;
  const nomor = rapikan(m[2]);
  const mati = m[1].toLowerCase() === 'nonaktif';
  mati ? list.add(nomor) : list.delete(nomor);
  simpan();
  return `Bot ${mati ? 'dimatiin' : 'diaktifin'} buat ${nomor}`;
}
