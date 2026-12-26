import { getStore } from '@netlify/blobs';
import { enviar } from '../enviar.mjs';
export default async (req) => {
  if (req.method === 'GET') return Response.json({ chave: Netlify.env.get('VAPID_PUBLIC') });
  const { senha, sub, clientes, teste } = await req.json();
  if (!Netlify.env.get('SENHA') || senha !== Netlify.env.get('SENHA')) return new Response('Senha incorreta', { status: 401 });
  if (!sub?.endpoint || !Array.isArray(clientes)) return new Response('Dados inválidos', { status: 400 });
  const store = getStore({ name: 'cobrancas', consistency: 'strong' });
  const atual = (await store.get('estado', { type: 'json' })) || { subs: [] };
  const subs = [...atual.subs.filter((s) => s.endpoint !== sub.endpoint), sub];
  await store.setJSON('estado', { subs, clientes });
  if (teste) await enviar([sub], 'Notificações ativadas', 'Você será avisado no dia de cada cobrança.');
  return Response.json({ ok: true });
};
export const config = { path: '/api/sync' };
