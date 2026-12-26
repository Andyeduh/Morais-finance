import { getStore } from '@netlify/blobs';
import { enviar } from '../enviar.mjs';
export default async () => {
  const store = getStore({ name: 'cobrancas', consistency: 'strong' });
  const estado = await store.get('estado', { type: 'json' });
  if (!estado) return;
  const [ano, mes, dia] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Boa_Vista' }).format(new Date()).split('-').map(Number);
  const ultimo = new Date(ano, mes, 0).getDate();
  const hoje = estado.clientes.filter((c) => !c.pago && Math.min(c.dia, ultimo) === dia);
  if (!hoje.length) return;
  const subs = await enviar(estado.subs, 'Dia de cobrança', 'Enviar cobrança: ' + hoje.map((c) => c.nome).join(', '));
  await store.setJSON('estado', { ...estado, subs });
};
export const config = { schedule: '0 13 * * *' };
