import { GoogleGenAI } from '@google/genai';
import { config } from './config.js';

const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function tanya(systemInstruction, contents) {
  const res = await client.models.generateContent({
    model: config.model, contents, config: { systemInstruction },
  });
  return res.text || '';
}
const history = new Map();
const system = `Kamu ${config.namaAI}, asisten pribadi AI milik ${config.namaBos} di WhatsApp.
Status bos sekarang: ${config.statusBos}.
Gaya santai pakai gue-lu, singkat. Di chat pertama, kenalin diri sebagai asisten AI,
bilang status bos, lalu tanya ada pesan apa. Jangan ngaku sebagai bos atau manusia,
jangan janji atas nama bos, dan jangan mengarang info tentang dia.`;

export async function jawab(chatId, text) {
  const contents = [...(history.get(chatId) || []), { role: 'user', parts: [{ text }] }];
  const out = await tanya(system, contents);
  if (out) history.set(chatId, [...contents, { role: 'model', parts: [{ text: out }] }].slice(-10));
  return out;
}

export async function tulisPesan(instruksi) {
  const out = await tanya(
    `Kamu ${config.namaAI}, asisten AI milik ${config.namaBos}. Tulis satu pesan WhatsApp
singkat sesuai instruksi bos, sebagai asistennya. Balas isi pesannya saja.`,
    instruksi);
  if (!out) throw new Error('AI ga ngasih jawaban');
  return out;
}
