// Executa o código dos nós Code fora do n8n, com a mesma biblioteca de datas (Luxon),
// para testar as regras de agenda: horários livres, expediente, feriados, conflitos,
// lembretes e botões. Não chama Google nem Telegram.
// Uso: npm install && node scripts/testar-agenda.mjs

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import { DateTime, Settings } from 'luxon';

const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'workflows');
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
const ler = (arq) => JSON.parse(readFileSync(path.join(pasta, arq), 'utf8'));

function codigoDo(arq, nomeNo) {
  const no = ler(arq).nodes.find((n) => n.name === nomeNo);
  if (!no) throw new Error(`nó ${nomeNo} não encontrado em ${arq}`);
  return no.parameters.jsCode;
}

// Roda um nó Code com entrada ($input) e saídas de nós anteriores ($('Nome')).
async function rodar(arq, nomeNo, entrada, anteriores = {}) {
  const $input = { all: () => entrada.map((json) => ({ json })), first: () => ({ json: entrada[0] }) };
  const $ = (nome) => {
    if (!(nome in anteriores)) throw new Error(`$('${nome}') não fornecido no teste`);
    return { first: () => ({ json: anteriores[nome] }), isExecuted: true };
  };
  const saida = await new AsyncFunction('$input', '$', 'DateTime', codigoDo(arq, nomeNo))($input, $, DateTime);
  return saida.map((i) => i.json);
}

// Relógio fixo. O instante é calculado antes de trocar o relógio do Luxon,
// senão DateTime.fromISO chamaria Settings.now de novo (recursão).
function fixarAgora(isoBrasilia) {
  const ms = DateTime.fromISO(isoBrasilia, { zone: 'America/Sao_Paulo' }).toMillis();
  Settings.now = () => ms;
}
// Agora fixo: quarta-feira, 16/12/2026, 08:00 em Brasília.
const PADRAO = '2026-12-16T08:00:00';
fixarAgora(PADRAO);

const evento = (id, ini, fim, extra = {}) => ({
  id,
  status: 'confirmed',
  summary: 'Avaliação - Alguém',
  start: { dateTime: `${ini}-03:00` },
  end: { dateTime: `${fim}-03:00` },
  ...extra,
});

let ok = 0;
async function teste(nome, fn) {
  try {
    await fn();
    ok++;
    console.log(`  ok  ${nome}`);
  } catch (e) {
    console.error(`  FALHOU  ${nome}\n    ${e.message}`);
    process.exitCode = 1;
  }
}

const H = '10-ferramenta-consultar-horarios.json';
const M = '11-ferramenta-marcar.json';
const B = '13-ferramenta-buscar-consulta.json';
const L = '02-lembrete-diario.json';
const C = '03-resposta-confirmacao.json';

async function consultar(data, eventos = [{}]) {
  const [prep] = await rodar(H, 'Preparar consulta', [{ data }]);
  const [res] = await rodar(H, 'Calcular horários livres', eventos, { 'Preparar consulta': prep });
  return { prep, res };
}

console.log('consultar_horarios');
await teste('sexta 18/12 sem eventos: 16 horários, sem 12h/12h30', async () => {
  const { res } = await consultar('2026-12-18');
  assert.equal(res.clinica_aberta, true);
  assert.equal(res.horarios_livres.length, 16);
  assert.ok(!res.horarios_livres.includes('12:00') && !res.horarios_livres.includes('12:30'));
  assert.ok(!res.horarios_livres.includes('18:00'));
  assert.match(res.data_por_extenso, /sexta-feira, 18 de dezembro de 2026/);
});
await teste('horários ocupados saem da lista', async () => {
  const { res } = await consultar('2026-12-18', [
    evento('a', '2026-12-18T09:00:00', '2026-12-18T09:30:00'),
    evento('b', '2026-12-18T14:00:00', '2026-12-18T15:00:00'),
  ]);
  assert.ok(!res.horarios_livres.includes('09:00'));
  assert.ok(!res.horarios_livres.includes('14:00') && !res.horarios_livres.includes('14:30'));
  assert.ok(res.horarios_livres.includes('09:30') && res.horarios_livres.includes('15:00'));
});
await teste('item vazio do alwaysOutputData é ignorado', async () => {
  const { res } = await consultar('2026-12-18', [{}]);
  assert.equal(res.horarios_livres.length, 16);
});
await teste('domingo 20/12: fechado e oferece segunda 21/12', async () => {
  const { res } = await consultar('2026-12-20');
  assert.equal(res.clinica_aberta, false);
  assert.match(res.motivo_fechado, /domingo/);
  assert.equal(res.proximo_dia_com_vagas.data, '2026-12-21');
});
await teste('Natal 25/12: feriado, próximo dia útil 28/12', async () => {
  const { res } = await consultar('2026-12-25');
  assert.match(res.motivo_fechado, /Natal/);
  assert.equal(res.proximo_dia_com_vagas.data, '2026-12-28');
});
await teste('dia lotado: oferece o próximo dia com vagas', async () => {
  const { res } = await consultar('2026-12-18', [
    evento('dia', '2026-12-18T09:00:00', '2026-12-18T18:00:00'),
  ]);
  assert.equal(res.clinica_aberta, true);
  assert.equal(res.horarios_livres.length, 0);
  assert.equal(res.proximo_dia_com_vagas.data, '2026-12-21');
});
await teste('hoje às 8h: respeita 1h de antecedência (a partir de 9h)', async () => {
  const { res } = await consultar('2026-12-16');
  assert.equal(res.horarios_livres[0], '09:00');
  fixarAgora('2026-12-16T10:10:00');
  const { res: res2 } = await consultar('2026-12-16');
  assert.equal(res2.horarios_livres[0], '11:30');
  fixarAgora(PADRAO);
});
await teste('data passada e formato inválido', async () => {
  const { res } = await consultar('2026-12-01');
  assert.equal(res.clinica_aberta, false);
  assert.match(res.motivo_fechado, /passou/);
  const { res: r2 } = await consultar('sexta');
  assert.equal(r2.clinica_aberta, false);
  assert.ok(r2.proximo_dia_com_vagas);
});
await teste('feriados móveis 2026/2027 (Páscoa calculada)', async () => {
  for (const [d, nome] of [['2026-02-17', 'Carnaval'], ['2026-04-03', 'Santa'], ['2026-06-04', 'Corpus'], ['2027-03-26', 'Santa'], ['2027-05-27', 'Corpus']]) {
    fixarAgora(DateTime.fromISO(`${d}T08:00:00`).minus({ days: 3 }).toFormat("yyyy-MM-dd'T'HH:mm:ss"));
    const { res } = await consultar(d);
    assert.match(String(res.motivo_fechado), new RegExp(nome), d);
  }
  fixarAgora(PADRAO);
});

async function marcar(inicio, eventos = [{}], nome = 'Maria Teste') {
  const [val] = await rodar(M, 'Validar pedido', [{ nome, chat_id: '123456', inicio }]);
  const [dec] = await rodar(M, 'Decidir marcação', eventos, { 'Validar pedido': val });
  return dec;
}

console.log('marcar');
await teste('horário livre: pode marcar, ISO com -03:00', async () => {
  const d = await marcar('2026-12-18T09:30');
  assert.equal(d.pode_marcar, true);
  assert.equal(d.inicio, '2026-12-18T09:30:00-03:00');
  assert.equal(d.fim, '2026-12-18T10:00:00-03:00');
  assert.match(d.inicio_por_extenso, /sexta-feira, 18 de dezembro de 2026, às 9h30/);
});
await teste('horário ocupado: recusa', async () => {
  const d = await marcar('2026-12-18T09:00', [evento('a', '2026-12-18T09:00:00', '2026-12-18T09:30:00')]);
  assert.equal(d.pode_marcar, false);
  assert.match(d.motivo, /ocupado/);
});
await teste('20h, 12h e domingo: recusa', async () => {
  assert.equal((await marcar('2026-12-18T20:00')).pode_marcar, false);
  assert.equal((await marcar('2026-12-18T12:00')).pode_marcar, false);
  const dom = await marcar('2026-12-20T10:00');
  assert.equal(dom.pode_marcar, false);
  assert.match(dom.motivo, /domingo/);
});
await teste('sem nome ou formato errado: recusa', async () => {
  assert.equal((await marcar('2026-12-18T09:30', [{}], '')).pode_marcar, false);
  assert.equal((await marcar('18/12 9h30')).pode_marcar, false);
});

console.log('buscar_consulta');
await teste('só lista consultas do próprio chat_id', async () => {
  const [r] = await rodar(B, 'Filtrar consultas do paciente', [
    evento('meu', '2026-12-18T09:30:00', '2026-12-18T10:00:00', { description: 'chat_id: 123456\nOrigem: x' }),
    evento('outro', '2026-12-18T10:00:00', '2026-12-18T10:30:00', { description: 'chat_id: 999' }),
    evento('quase', '2026-12-18T11:00:00', '2026-12-18T11:30:00', { description: 'chat_id: 1234567' }),
  ], { 'Pedido de busca': { chat_id: '123456' } });
  assert.equal(r.total, 1);
  assert.equal(r.consultas[0].id_evento, 'meu');
});

console.log('lembrete diário');
await teste('janela de amanhã', async () => {
  const [j] = await rodar(L, 'Janela de amanhã', [{}]);
  assert.equal(j.data, '2026-12-17');
});
await teste('com consulta: gera um lembrete por evento', async () => {
  const r = await rodar(L, 'Preparar lembretes', [
    evento('ev1', '2026-12-17T09:30:00', '2026-12-17T10:00:00', { description: 'chat_id: 123456' }),
  ]);
  assert.equal(r.length, 1);
  assert.equal(r[0].chat_id, '123456');
  assert.match(r[0].texto, /quinta-feira, 17 de dezembro, às 9h30/);
});
await teste('sem consulta (ou sem chat_id): não gera nada', async () => {
  assert.equal((await rodar(L, 'Preparar lembretes', [{}])).length, 0);
  assert.equal((await rodar(L, 'Preparar lembretes', [evento('x', '2026-12-17T09:30:00', '2026-12-17T10:00:00')])).length, 0);
});

console.log('botões Confirmar/Cancelar');
async function clicar(dados, chatClique, ev) {
  const [interp] = await rodar(C, 'Interpretar clique', [{ dados, chat_id: chatClique }]);
  const [dec] = await rodar(C, 'Decidir', [ev], { 'Interpretar clique': interp });
  return dec;
}
const evAmanha = evento('ev1', '2026-12-17T09:30:00', '2026-12-17T10:00:00', { description: 'chat_id: 123456', summary: 'Avaliação - Maria Teste' });
await teste('Confirmar: novo título com [confirmada]', async () => {
  const d = await clicar('confirmar:ev1', '123456', evAmanha);
  assert.equal(d.acao_final, 'confirmar');
  assert.equal(d.novo_titulo, 'Avaliação - Maria Teste [confirmada]');
});
await teste('Confirmar de novo: não duplica', async () => {
  const d = await clicar('confirmar:ev1', '123456', { ...evAmanha, summary: 'Avaliação - Maria Teste [confirmada]' });
  assert.equal(d.acao_final, 'ja_confirmada');
});
await teste('Cancelar: apaga', async () => {
  assert.equal((await clicar('cancelar:ev1', '123456', evAmanha)).acao_final, 'cancelar');
});
await teste('clique de outro chat: não mexe na consulta', async () => {
  assert.equal((await clicar('cancelar:ev1', '999', evAmanha)).acao_final, 'nao_encontrada');
});
await teste('dados de botão inválidos', async () => {
  const [i] = await rodar(C, 'Interpretar clique', [{ dados: 'apagar_tudo', chat_id: '1' }]);
  assert.equal(i.acao, 'invalida');
});

console.log(process.exitCode ? '\nHá testes falhando.' : `\nOK: ${ok} testes passaram.`);
