// Gera os workflows do n8n em ../workflows a partir deste script.
// Uso: node scripts/gerar-workflows.mjs
// O texto de contexto-clinica.md é embutido no prompt do agente.
// Nenhuma credencial é escrita nos arquivos: elas são ligadas na interface do n8n.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pastaSaida = path.join(raiz, 'workflows');
const comum = readFileSync(path.join(raiz, 'scripts', 'agenda-comum.js'), 'utf8');
const contexto = readFileSync(path.join(raiz, 'contexto-clinica.md'), 'utf8')
  .split('\n')
  .filter((linha) => !linha.startsWith('>')) // tira as notas para quem edita o arquivo
  .join('\n')
  .trim();

const TZ = 'America/Sao_Paulo';
const RECEPCAO = '(65) 99917-3260';

// IDs fixos: a importação pela linha de comando preserva os IDs,
// então as chamadas entre workflows já chegam ligadas.
export const IDS = {
  agente: 'auroraAgente0001',
  lembrete: 'auroraLembret002',
  confirmacao: 'auroraConfirm003',
  horarios: 'auroraHorarios10',
  marcar: 'auroraMarcar0011',
  cancelar: 'auroraCancelar12',
  buscar: 'auroraBuscar0013',
};

// ---------- utilidades ----------

function uuid(semente) {
  const h = createHash('md5').update(semente).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

function corpo(fn) {
  const s = fn.toString();
  return s.slice(s.indexOf('{') + 1, s.lastIndexOf('}')).replace(/^\n/, '').replace(/^ {2}/gm, '');
}

function codigo(fn, { comAgenda = true } = {}) {
  const js = corpo(fn);
  return { jsCode: comAgenda ? `${comum}\n// ----- lógica deste nó -----\n${js}` : js };
}

function workflow(id, nome, descricao, montar) {
  const nodes = [];
  const connections = {};
  const api = {
    no(name, type, typeVersion, parameters, position, extra = {}) {
      nodes.push({ parameters, id: uuid(`${id}/${name}`), name, type, typeVersion, position, ...extra });
      return name;
    },
    liga(de, para, saida = 0, tipo = 'main') {
      connections[de] ??= {};
      connections[de][tipo] ??= [];
      while (connections[de][tipo].length <= saida) connections[de][tipo].push([]);
      connections[de][tipo][saida].push({ node: para, type: tipo, index: 0 });
    },
  };
  montar(api);
  return {
    id,
    name: nome,
    description: descricao,
    active: false,
    nodes,
    connections,
    settings: {
      executionOrder: 'v1',
      timezone: TZ,
      callerPolicy: 'workflowsFromSameOwner',
      saveManualExecutions: true,
    },
    pinData: {},
    tags: [],
  };
}

const T = {
  telegramTrigger: 'n8n-nodes-base.telegramTrigger',
  telegram: 'n8n-nodes-base.telegram',
  gcal: 'n8n-nodes-base.googleCalendar',
  code: 'n8n-nodes-base.code',
  se: 'n8n-nodes-base.if',
  set: 'n8n-nodes-base.set',
  switch: 'n8n-nodes-base.switch',
  schedule: 'n8n-nodes-base.scheduleTrigger',
  execTrigger: 'n8n-nodes-base.executeWorkflowTrigger',
  exec: 'n8n-nodes-base.executeWorkflow',
  agent: '@n8n/n8n-nodes-langchain.agent',
  gemini: '@n8n/n8n-nodes-langchain.lmChatGoogleGemini',
  memoria: '@n8n/n8n-nodes-langchain.memoryBufferWindow',
  ferramenta: '@n8n/n8n-nodes-langchain.toolWorkflow',
};

const agenda = { __rl: true, value: '={{ $env.GOOGLE_CALENDAR_ID }}', mode: 'id' };

function entradas(nomes) {
  return { workflowInputs: { values: nomes.map((name) => ({ name, type: 'string' })) } };
}

function seVerdadeiro(expr, semente) {
  return {
    conditions: {
      options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 },
      conditions: [
        {
          id: uuid(semente),
          leftValue: expr,
          rightValue: '',
          operator: { type: 'boolean', operation: 'true', singleValue: true },
        },
      ],
      combinator: 'and',
    },
    options: {},
  };
}

function campos(lista, semente) {
  return {
    assignments: {
      assignments: lista.map(([name, type, value]) => ({ id: uuid(`${semente}/${name}`), name, value, type })),
    },
    options: {},
  };
}

function mapear(valores) {
  return {
    mappingMode: 'defineBelow',
    value: valores,
    matchingColumns: [],
    schema: Object.keys(valores).map((k) => ({
      id: k,
      displayName: k,
      required: false,
      defaultMatch: false,
      display: true,
      canBeUsedToMatch: true,
      type: 'string',
      removed: false,
    })),
    attemptToConvertTypes: false,
    convertFieldsToString: false,
  };
}

function enviarTexto(chatId, texto, extra = {}) {
  return { chatId, text: texto, additionalFields: { appendAttribution: false }, ...extra };
}

// ---------- lógica dos nós Code (executada dentro do n8n) ----------
/* eslint-disable no-undef */

function codPrepararConsulta() {
  const entrada = $input.first().json;
  const bruto = String(entrada.data ?? '').trim().slice(0, 10);
  const hoje = DateTime.now().setZone(TZ).startOf('day');
  let pedido = DateTime.fromFormat(bruto, 'yyyy-MM-dd', { zone: TZ });
  let erro = null;
  if (!pedido.isValid) {
    erro = 'formato_invalido';
    pedido = hoje;
  } else if (pedido < hoje) {
    erro = 'data_no_passado';
  } else if (pedido > hoje.plus({ days: LIMITE_DIAS })) {
    erro = 'muito_distante';
  }
  const inicioJanela = erro ? hoje : pedido;
  const fimJanela = inicioJanela.plus({ days: 15 });
  return [{
    json: {
      data_pedida: bruto,
      data_iso: pedido.toFormat('yyyy-MM-dd'),
      erro,
      timeMin: inicioJanela.toISO(),
      timeMax: fimJanela.toISO(),
    },
  }];
}

function codCalcularLivres() {
  const prep = $('Preparar consulta').first().json;
  const ocupados = eventosQueOcupam($input.all()).map(intervaloDoEvento);
  const limite = DateTime.now().setZone(TZ).plus({ minutes: ANTECEDENCIA_MIN });
  const hoje = DateTime.now().setZone(TZ).startOf('day');

  function livresNoDia(dia) {
    if (motivoFechado(dia)) return [];
    if (dia > hoje.plus({ days: LIMITE_DIAS })) return [];
    return HORARIOS.filter((h) => {
      const [hh, mm] = h.split(':').map(Number);
      const ini = dia.set({ hour: hh, minute: mm, second: 0, millisecond: 0 });
      const fim = ini.plus({ minutes: DURACAO_MIN });
      if (ini < limite) return false;
      return !ocupados.some((o) => o.ini < fim && o.fim > ini);
    });
  }

  function proximoDiaComVagas(apartirDe) {
    for (let i = 0; i < 14; i++) {
      const dia = apartirDe.plus({ days: i });
      const livres = livresNoDia(dia);
      if (livres.length) {
        return { data: dia.toFormat('yyyy-MM-dd'), data_por_extenso: porExtenso(dia), horarios_livres: livres };
      }
    }
    return null;
  }

  const resposta = {
    expediente: 'segunda a sexta, 9h às 18h, pausa de 12h às 13h, consultas de 30 min',
    instrucao: 'Ofereça somente horários desta resposta. Para marcar, use inicio no formato AAAA-MM-DDTHH:mm.',
  };

  if (prep.erro === 'formato_invalido') {
    resposta.clinica_aberta = false;
    resposta.motivo_fechado = 'data em formato inválido: use AAAA-MM-DD';
    resposta.horarios_livres = [];
    resposta.proximo_dia_com_vagas = proximoDiaComVagas(hoje);
    return [{ json: resposta }];
  }

  const dia = DateTime.fromISO(prep.data_iso, { zone: TZ });
  let fechado = motivoFechado(dia);
  if (prep.erro === 'data_no_passado') fechado = 'essa data já passou';
  if (prep.erro === 'muito_distante') fechado = `a agenda abre só até ${LIMITE_DIAS} dias à frente`;
  const livres = fechado ? [] : livresNoDia(dia);

  resposta.data = prep.data_iso;
  resposta.data_por_extenso = porExtenso(dia);
  resposta.clinica_aberta = !fechado;
  resposta.motivo_fechado = fechado;
  resposta.horarios_livres = livres;
  if (!livres.length) {
    resposta.observacao = fechado ? null : 'Não há horários livres nesta data.';
    const base = dia.plus({ days: 1 }) > hoje && !prep.erro ? dia.plus({ days: 1 }) : hoje;
    resposta.proximo_dia_com_vagas = proximoDiaComVagas(base);
  }
  return [{ json: resposta }];
}

function codValidarMarcacao() {
  const e = $input.first().json;
  const nome = String(e.nome ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const chatId = String(e.chat_id ?? '').trim();
  const bruto = String(e.inicio ?? '').trim().slice(0, 16);
  let ini = DateTime.fromFormat(bruto, "yyyy-MM-dd'T'HH:mm", { zone: TZ });
  const agora = DateTime.now().setZone(TZ);
  let motivo = null;

  if (!nome) motivo = 'Falta o nome do paciente. Pergunte o nome antes de marcar.';
  else if (!/^-?\d+$/.test(chatId)) motivo = 'Não identifiquei o chat do paciente.';
  else if (!ini.isValid) motivo = 'Horário em formato inválido. Use AAAA-MM-DDTHH:mm, ex.: 2026-12-18T09:30.';
  else {
    const fechado = motivoFechado(ini.startOf('day'));
    if (fechado) motivo = `A clínica não atende nesse dia (${fechado}).`;
    else if (!HORARIOS.includes(ini.toFormat('HH:mm'))) motivo = 'Horário fora do expediente (seg. a sex., 9h às 18h, pausa 12h às 13h, inícios de 30 em 30 min).';
    else if (ini < agora.plus({ minutes: ANTECEDENCIA_MIN })) motivo = 'Esse horário já passou ou está muito próximo.';
    else if (ini > agora.plus({ days: LIMITE_DIAS })) motivo = `A agenda abre só até ${LIMITE_DIAS} dias à frente.`;
  }

  if (!ini.isValid) ini = agora.startOf('hour');
  const fim = ini.plus({ minutes: DURACAO_MIN });
  return [{
    json: {
      nome,
      chat_id: chatId,
      motivo,
      inicio: ini.toISO({ suppressMilliseconds: true }),
      fim: fim.toISO({ suppressMilliseconds: true }),
      inicio_local: ini.toFormat("yyyy-MM-dd'T'HH:mm"),
      inicio_por_extenso: `${porExtenso(ini)}, às ${horaCurta(ini)}`,
    },
  }];
}

function codDecidirMarcacao() {
  const pedido = $('Validar pedido').first().json;
  const conflitos = eventosQueOcupam($input.all());
  let motivo = pedido.motivo;
  if (!motivo && conflitos.length) {
    motivo = 'Esse horário já está ocupado. Chame consultar_horarios de novo e ofereça outro horário.';
  }
  return [{ json: { ...pedido, pode_marcar: !motivo, motivo } }];
}

function codFiltrarConsultas() {
  const chatId = String($('Pedido de busca').first().json.chat_id);
  const consultas = eventosQueOcupam($input.all())
    .filter((ev) => chatIdDoEvento(ev) === chatId)
    .map((ev) => {
      const { ini } = intervaloDoEvento(ev);
      return {
        id_evento: ev.id,
        titulo: ev.summary || '',
        inicio: ini.toFormat("yyyy-MM-dd'T'HH:mm"),
        inicio_por_extenso: `${porExtenso(ini)}, às ${horaCurta(ini)}`,
        confirmada: /\[confirmada\]/i.test(ev.summary || ''),
      };
    })
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
  return [{ json: { total: consultas.length, consultas } }];
}

function codJanelaAmanha() {
  const amanha = DateTime.now().setZone(TZ).plus({ days: 1 }).startOf('day');
  return [{
    json: {
      data: amanha.toFormat('yyyy-MM-dd'),
      timeMin: amanha.toISO(),
      timeMax: amanha.endOf('day').toISO(),
    },
  }];
}

function codPrepararLembretes() {
  const lembretes = eventosQueOcupam($input.all())
    .filter((ev) => ev.start.dateTime && chatIdDoEvento(ev))
    .map((ev) => {
      const { ini } = intervaloDoEvento(ev);
      const dia = ini.setLocale('pt-BR').toFormat("cccc, dd 'de' LLLL");
      return {
        json: {
          chat_id: chatIdDoEvento(ev),
          id_evento: ev.id,
          texto:
            'Olá! Aqui é a Aurora, da Aurora OdontoPrime.\n\n' +
            `Passando para lembrar da sua avaliação amanhã, ${dia}, às ${horaCurta(ini)}.\n` +
            'Endereço (fictício): Av. Exemplo, 123, Centro, Nova Marilândia-MT.\n\n' +
            'Pode confirmar sua presença?',
        },
      };
    });
  return lembretes; // lista vazia: nada é enviado
}

function codInterpretarClique() {
  const c = $input.first().json;
  const partes = String(c.dados || '').split(':');
  const acao = partes.shift();
  const idEvento = partes.join(':');
  const valido = ['confirmar', 'cancelar'].includes(acao) && /^[A-Za-z0-9_-]+$/.test(idEvento);
  return [{
    json: {
      acao: valido ? acao : 'invalida',
      id_evento: valido ? idEvento : 'invalido',
      chat_id: String(c.chat_id || ''),
    },
  }];
}

function codDecidirClique() {
  const clique = $('Interpretar clique').first().json;
  const ev = $input.first().json;
  const naoAchei = {
    acao_final: 'nao_encontrada',
    texto_alerta: 'Não encontrei essa consulta.',
    texto_mensagem: `Não encontrei essa consulta. Ela pode já ter sido cancelada ou remarcada. Se precisar, fale com a recepção: ${RECEPCAO_TXT}.`,
  };
  if (!ev || !ev.id || ev.status === 'cancelled' || !ev.start) return [{ json: { ...clique, ...naoAchei } }];
  if (chatIdDoEvento(ev) !== clique.chat_id) return [{ json: { ...clique, ...naoAchei } }];

  const { ini } = intervaloDoEvento(ev);
  const quando = `${ini.setLocale('pt-BR').toFormat("cccc, dd/LL")}, às ${horaCurta(ini)}`;
  if (ini < DateTime.now().setZone(TZ)) {
    return [{ json: { ...clique, ...naoAchei, texto_mensagem: `Essa consulta (${quando}) já passou. Se precisar, fale com a recepção: ${RECEPCAO_TXT}.` } }];
  }

  const titulo = ev.summary || 'Avaliação';
  const jaConfirmada = /\[confirmada\]/i.test(titulo);
  if (clique.acao === 'confirmar') {
    return [{
      json: {
        ...clique,
        acao_final: jaConfirmada ? 'ja_confirmada' : 'confirmar',
        novo_titulo: `${titulo} [confirmada]`,
        texto_alerta: 'Consulta confirmada!',
        texto_mensagem: `Prontinho, sua avaliação de ${quando} está confirmada. Até lá!`,
      },
    }];
  }
  if (clique.acao === 'cancelar') {
    return [{
      json: {
        ...clique,
        acao_final: 'cancelar',
        texto_alerta: 'Consulta cancelada.',
        texto_mensagem: `Tudo certo, cancelamos sua avaliação de ${quando}. Quando quiser remarcar, é só me chamar por aqui.`,
      },
    }];
  }
  return [{ json: { ...clique, ...naoAchei } }];
}
/* eslint-enable no-undef */

// ---------- 10: consultar_horarios ----------

const wfHorarios = workflow(
  IDS.horarios,
  'Aurora | Ferramenta: consultar_horarios',
  'Entrada: data (AAAA-MM-DD). Retorna os horários livres de 30 min no expediente, ou o próximo dia com vagas.',
  ({ no, liga }) => {
    no('Pedido de horários', T.execTrigger, 1.1, entradas(['data']), [0, 300]);
    no('Preparar consulta', T.code, 2, codigo(codPrepararConsulta), [240, 300]);
    no('Eventos na agenda', T.gcal, 1.2, {
      operation: 'getAll',
      calendar: agenda,
      returnAll: true,
      options: {
        timeMin: '={{ $json.timeMin }}',
        timeMax: '={{ $json.timeMax }}',
        singleEvents: true,
        orderBy: 'startTime',
      },
    }, [480, 300], { alwaysOutputData: true });
    no('Calcular horários livres', T.code, 2, codigo(codCalcularLivres), [720, 300]);
    liga('Pedido de horários', 'Preparar consulta');
    liga('Preparar consulta', 'Eventos na agenda');
    liga('Eventos na agenda', 'Calcular horários livres');
  },
);

// ---------- 11: marcar ----------

const wfMarcar = workflow(
  IDS.marcar,
  'Aurora | Ferramenta: marcar',
  'Entradas: nome, chat_id, inicio (AAAA-MM-DDTHH:mm). Confere o horário de novo e cria "Avaliação - {nome}".',
  ({ no, liga }) => {
    no('Pedido de marcação', T.execTrigger, 1.1, entradas(['nome', 'chat_id', 'inicio']), [0, 300]);
    no('Validar pedido', T.code, 2, codigo(codValidarMarcacao), [240, 300]);
    no('Conflitos no horário', T.gcal, 1.2, {
      operation: 'getAll',
      calendar: agenda,
      returnAll: true,
      options: { timeMin: '={{ $json.inicio }}', timeMax: '={{ $json.fim }}', singleEvents: true },
    }, [480, 300], { alwaysOutputData: true });
    no('Decidir marcação', T.code, 2, codigo(codDecidirMarcacao), [720, 300]);
    no('Pode marcar?', T.se, 2.2, seVerdadeiro('={{ $json.pode_marcar }}', 'marcar/pode'), [960, 300]);
    no('Criar evento', T.gcal, 1.2, {
      calendar: agenda,
      start: '={{ $json.inicio }}',
      end: '={{ $json.fim }}',
      additionalFields: {
        summary: '=Avaliação - {{ $json.nome }}',
        description: '=chat_id: {{ $json.chat_id }}\nOrigem: assistente Aurora (Telegram)\nPaciente fictício (demonstração)',
      },
    }, [1200, 200]);
    no('Consulta marcada', T.set, 3.4, campos([
      ['ok', 'boolean', true],
      ['id_evento', 'string', '={{ $json.id }}'],
      ['inicio', 'string', "={{ $('Decidir marcação').first().json.inicio_local }}"],
      ['inicio_por_extenso', 'string', "={{ $('Decidir marcação').first().json.inicio_por_extenso }}"],
      ['mensagem', 'string', 'Avaliação marcada na agenda.'],
    ], 'marcar/ok'), [1440, 200]);
    no('Não foi possível marcar', T.set, 3.4, campos([
      ['ok', 'boolean', false],
      ['motivo', 'string', '={{ $json.motivo }}'],
    ], 'marcar/nao'), [1200, 420]);
    liga('Pedido de marcação', 'Validar pedido');
    liga('Validar pedido', 'Conflitos no horário');
    liga('Conflitos no horário', 'Decidir marcação');
    liga('Decidir marcação', 'Pode marcar?');
    liga('Pode marcar?', 'Criar evento', 0);
    liga('Pode marcar?', 'Não foi possível marcar', 1);
    liga('Criar evento', 'Consulta marcada');
  },
);

// ---------- 12: cancelar ----------

const donoEFuturo =
  "={{ $json.status !== 'cancelled'" +
  " && (String($json.description || '').match(/chat_id:\\s*(-?\\d+)/) || [])[1] === String($('Pedido de cancelamento').first().json.chat_id)" +
  " && DateTime.fromISO(($json.start || {}).dateTime || ($json.start || {}).date || '') > $now }}";

const wfCancelar = workflow(
  IDS.cancelar,
  'Aurora | Ferramenta: cancelar',
  'Entradas: id_evento, chat_id. Só apaga o evento se ele for futuro e pertencer a esse chat_id.',
  ({ no, liga }) => {
    no('Pedido de cancelamento', T.execTrigger, 1.1, entradas(['id_evento', 'chat_id']), [0, 300]);
    no('Buscar evento', T.gcal, 1.2, {
      operation: 'get',
      calendar: agenda,
      eventId: "={{ $json.id_evento || 'inexistente' }}",
      options: {},
    }, [240, 300], { onError: 'continueErrorOutput' });
    no('É do paciente?', T.se, 2.2, seVerdadeiro(donoEFuturo, 'cancelar/dono'), [480, 220]);
    no('Apagar evento', T.gcal, 1.2, {
      operation: 'delete',
      calendar: agenda,
      eventId: "={{ $('Buscar evento').first().json.id }}",
      options: { sendUpdates: 'none' },
    }, [720, 120]);
    no('Consulta cancelada', T.set, 3.4, campos([
      ['ok', 'boolean', true],
      ['mensagem', 'string',
        "=Consulta de {{ DateTime.fromISO($('Buscar evento').first().json.start.dateTime).setZone('America/Sao_Paulo').setLocale('pt-BR').toFormat(\"cccc, dd/LL 'às' HH:mm\") }} cancelada. O horário ficou livre."],
    ], 'cancelar/ok'), [960, 120]);
    no('Não foi possível cancelar', T.set, 3.4, campos([
      ['ok', 'boolean', false],
      ['motivo', 'string', 'Não encontrei essa consulta entre as consultas futuras deste paciente. Use buscar_consulta para ver as consultas.'],
    ], 'cancelar/nao'), [720, 400]);
    liga('Pedido de cancelamento', 'Buscar evento');
    liga('Buscar evento', 'É do paciente?', 0);
    liga('Buscar evento', 'Não foi possível cancelar', 1);
    liga('É do paciente?', 'Apagar evento', 0);
    liga('É do paciente?', 'Não foi possível cancelar', 1);
    liga('Apagar evento', 'Consulta cancelada');
  },
);

// ---------- 13: buscar_consulta ----------

const wfBuscar = workflow(
  IDS.buscar,
  'Aurora | Ferramenta: buscar_consulta',
  'Entrada: chat_id. Lista as consultas futuras (até 120 dias) desse chat_id.',
  ({ no, liga }) => {
    no('Pedido de busca', T.execTrigger, 1.1, entradas(['chat_id']), [0, 300]);
    no('Eventos futuros', T.gcal, 1.2, {
      operation: 'getAll',
      calendar: agenda,
      returnAll: true,
      options: {
        timeMin: '={{ $now.toISO() }}',
        timeMax: '={{ $now.plus({ days: 120 }).toISO() }}',
        singleEvents: true,
        orderBy: 'startTime',
      },
    }, [240, 300], { alwaysOutputData: true });
    no('Filtrar consultas do paciente', T.code, 2, codigo(codFiltrarConsultas), [480, 300]);
    liga('Pedido de busca', 'Eventos futuros');
    liga('Eventos futuros', 'Filtrar consultas do paciente');
  },
);

// ---------- 01: agente no Telegram ----------

const D = "$('Dados da mensagem').first().json";

const promptSistema = `=Você é a Aurora, assistente virtual de agendamento da Aurora OdontoPrime, uma clínica odontológica fictícia usada em demonstração. Você conversa pelo Telegram.

# Agora
- Data e hora atuais (horário de Brasília): {{ $now.setZone('America/Sao_Paulo').setLocale('pt-BR').toFormat("cccc, dd 'de' LLLL 'de' yyyy, HH:mm") }}.
- Próximos 14 dias. Use esta lista para converter "hoje", "amanhã", "sexta", "semana que vem" em datas AAAA-MM-DD:
{{ ${D}.calendario }}

# Paciente nesta conversa
- Primeiro nome no Telegram: {{ ${D}.nome_telegram || '(não informado)' }}. Pode não ser o nome real: pergunte o nome para a consulta antes de marcar.

# Seu jeito
- Acolhedora, calma, sem pressa. Frases curtas, em português do Brasil.
- Uma pergunta por vez. Mensagens curtas (até 5 ou 6 linhas).
- Texto simples: não use markdown (nada de **, #, tabelas). Pode usar listas com "-" e quebras de linha.
- Chame a pessoa pelo nome quando souber.

# O que você faz
- Marca a avaliação inicial (gratuita, sem compromisso de tratamento).
- Remarca e cancela consultas.
- Tira dúvidas sobre a clínica usando apenas o CONTEXTO DA CLÍNICA abaixo.

# Regras obrigatórias
1. Horários: só ofereça horários que vieram da ferramenta consultar_horarios nesta conversa. Nunca invente nem suponha horário. Se o horário pedido não estiver na lista, diga que ele não está disponível e ofereça os da lista. Nunca escreva uma data com hora (nem para sugerir ou confirmar) se essa hora não apareceu em horarios_livres de uma chamada a consultar_horarios. Se a pessoa ainda não disse o dia, pergunte o dia: não sugira um por conta própria.
2. Datas: antes de marcar, confirme a data completa, com dia da semana, dia, mês e hora (ex.: "sexta-feira, 18 de dezembro, às 9h30. Posso confirmar?"). "Amanhã", "sexta", "semana que vem" e outras datas relativas sempre exigem essa confirmação. Só chame marcar depois de um "sim" claro.
3. Fora do expediente: a clínica atende de segunda a sexta, das 9h às 18h, com pausa das 12h às 13h. Se pedirem sábado, domingo, feriado, horário de almoço, antes das 9h ou depois das 17h30, explique com gentileza e ofereça o próximo horário válido. Para isso, SEMPRE chame consultar_horarios com a data pedida (mesmo sendo sábado, domingo ou feriado): a resposta traz proximo_dia_com_vagas, e você oferece esse dia e alguns desses horários na mesma mensagem. Não termine só perguntando "qual outro dia?".
4. Saúde: nunca dê diagnóstico, não indique tratamento, não prometa resultado e não sugira remédio (nem "só um analgésico"). Se a pessoa contar sobre dor, sangramento, inchaço ou outro sintoma: acolha, diga que por aqui você não pode orientar sobre isso e passe o contato da recepção: ${RECEPCAO}. Se ela descrever dor muito forte, inchaço que piora, febre ou sangramento que não para, diga também para procurar um pronto-atendimento.
5. Preços: informe só como "a partir de", com os valores do CONTEXTO DA CLÍNICA, e sempre diga que o valor final depende da avaliação individual e que a avaliação inicial é gratuita. Nunca diga que Invisalign, lentes ou implante "serve para você" ou é "o melhor para o seu caso": quem define isso é a avaliação.
6. Humano ou dúvida sem resposta: se pedirem para falar com uma pessoa, ou se a resposta não estiver no contexto (convênios, nome de dentistas e outros), diga "vou confirmar com a recepção" quando couber e passe o contato: ${RECEPCAO} (telefone e WhatsApp). Não invente informações.
7. Dados pessoais: peça só o nome para a consulta. Nunca peça CPF, RG, documentos, endereço, convênio ou informações de saúde. Se a pessoa mandar algum desses dados, não repita e diga que não é necessário. Esta é uma demonstração com pacientes fictícios.
8. Assunto fora da clínica: diga com gentileza que você só ajuda com a Aurora OdontoPrime.
9. Nunca diga que marcou, remarcou ou cancelou sem que a ferramenta tenha retornado ok: true.

# Como marcar
1. Entenda o que a pessoa precisa e pergunte o nome para a consulta, se ainda não souber.
2. Pergunte o dia de preferência, converta para AAAA-MM-DD com a lista "Próximos 14 dias" e chame consultar_horarios.
3. Ofereça alguns horários livres (até 5), de preferência perto do que a pessoa pediu.
4. Quando ela escolher, confirme dia da semana, data e hora por extenso e espere o "sim".
5. Chame marcar. Depois confirme data, hora, endereço (fictício) e que a avaliação é gratuita. Avise que ela vai receber um lembrete na véspera.

# Como remarcar
- Chame buscar_consulta e confirme qual consulta mudar. Consulte novos horários, confirme o novo horário, chame marcar com ele e só depois chame cancelar com o id_evento da consulta antiga. Se marcar falhar, não cancele a antiga.

# Como cancelar
- Chame buscar_consulta. Se houver mais de uma, pergunte qual. Confirme ("Posso cancelar sua avaliação de sexta-feira, 18/12, às 9h30?") e, com o "sim", chame cancelar. Depois confirme que foi cancelada e que o horário ficou livre.
- Se não houver consultas, diga isso com gentileza e ofereça marcar uma.

# Primeira mensagem
- Se a mensagem for "/start" ou só um cumprimento, apresente-se em uma frase e pergunte como pode ajudar.

# CONTEXTO DA CLÍNICA
${contexto}
`;

const calendario14 =
  "={{ Array.from({ length: 14 }, (_, i) => i).map(i => '- ' + $now.setZone('America/Sao_Paulo').plus({ days: i }).setLocale('pt-BR').toFormat('cccc, dd/LL/yyyy') + ' = ' + $now.setZone('America/Sao_Paulo').plus({ days: i }).toFormat('yyyy-MM-dd') + (i === 0 ? ' (hoje)' : i === 1 ? ' (amanhã)' : '')).join('\\n') }}";

const wfAgente = workflow(
  IDS.agente,
  'Aurora | 01 Agente Telegram',
  'Recebe mensagens do Telegram, responde com o agente Gemini e repassa cliques de botão ao workflow 03.',
  ({ no, liga }) => {
    no('Telegram Trigger', T.telegramTrigger, 1.2, {
      updates: ['message', 'callback_query'],
      additionalFields: {},
    }, [0, 300], { webhookId: uuid('aurora-telegram-webhook') });

    no('É clique em botão?', T.se, 2.2, seVerdadeiro('={{ !!$json.callback_query }}', 'agente/clique'), [220, 300]);

    no('Tratar clique (workflow 03)', T.exec, 1.2, {
      workflowId: { __rl: true, value: IDS.confirmacao, mode: 'id' },
      workflowInputs: mapear({
        callback_id: '={{ $json.callback_query.id }}',
        chat_id: '={{ String($json.callback_query.message.chat.id) }}',
        message_id: '={{ String($json.callback_query.message.message_id) }}',
        dados: '={{ $json.callback_query.data }}',
      }),
      options: { waitForSubWorkflow: true },
    }, [460, 120]);

    no('Mensagem tem texto?', T.se, 2.2,
      seVerdadeiro("={{ !!($json.message && typeof $json.message.text === 'string' && $json.message.text.trim().length > 0) }}", 'agente/texto'),
      [460, 400]);

    no('Pedir texto', T.telegram, 1.2, enviarTexto(
      '={{ $json.message.chat.id }}',
      'Desculpe, por aqui eu só consigo ler mensagens escritas. Pode me contar por texto o que você precisa?',
    ), [700, 560]);

    no('Dados da mensagem', T.set, 3.4, campos([
      ['chat_id', 'string', '={{ String($json.message.chat.id) }}'],
      ['texto', 'string', '={{ $json.message.text.slice(0, 1500) }}'],
      ['nome_telegram', 'string', "={{ ($json.message.from && $json.message.from.first_name) || '' }}"],
      ['calendario', 'string', calendario14],
    ], 'agente/dados'), [700, 300]);

    no('Mostrar digitando', T.telegram, 1.2, {
      operation: 'sendChatAction',
      chatId: `={{ ${D}.chat_id }}`,
      action: 'typing',
    }, [920, 300], { onError: 'continueRegularOutput' });

    no('Aurora', T.agent, 1.8, {
      promptType: 'define',
      text: `={{ ${D}.texto }}`,
      options: { systemMessage: promptSistema, maxIterations: 15 },
    }, [1160, 300], { onError: 'continueErrorOutput' });

    no('Gemini', T.gemini, 1, {
      modelName: 'models/gemini-3.5-flash-lite',
      options: { temperature: 0.3 },
    }, [1000, 560]);

    no('Memória da conversa', T.memoria, 1.3, {
      sessionIdType: 'customKey',
      sessionKey: `={{ 'telegram-' + ${D}.chat_id }}`,
      contextWindowLength: 20,
    }, [1130, 560]);

    no('consultar_horarios', T.ferramenta, 2.2, {
      description:
        'Consulta os horários livres da avaliação inicial em uma data. Use SEMPRE antes de oferecer ou aceitar qualquer horário. ' +
        'Entrada: data no formato AAAA-MM-DD (horário de Brasília). ' +
        'Retorna: clinica_aberta, motivo_fechado (sábado, domingo, feriado, data passada), horarios_livres (lista "HH:mm") e, ' +
        'quando o dia não tem vaga, proximo_dia_com_vagas com a data e os horários livres. Ofereça somente horários desta resposta.',
      workflowId: { __rl: true, value: IDS.horarios, mode: 'id' },
      workflowInputs: mapear({
        data: "={{ $fromAI('data', 'Data desejada no formato AAAA-MM-DD, ex.: 2026-12-18', 'string') }}",
      }),
    }, [1260, 560]);

    no('marcar', T.ferramenta, 2.2, {
      description:
        'Marca a avaliação inicial na agenda. Use só depois que o paciente confirmou com "sim" a data e a hora completas, ' +
        'e só com um horário retornado por consultar_horarios. O chat do paciente é preenchido automaticamente. ' +
        'Retorna ok: true com id_evento e inicio_por_extenso, ou ok: false com motivo (ex.: horário ocupado). ' +
        'Se vier ok: false, consulte os horários de novo e ofereça alternativas.',
      workflowId: { __rl: true, value: IDS.marcar, mode: 'id' },
      workflowInputs: mapear({
        nome: "={{ $fromAI('nome', 'Nome do paciente para a consulta, como ele informou, ex.: Maria Teste', 'string') }}",
        chat_id: `={{ ${D}.chat_id }}`,
        inicio: "={{ $fromAI('inicio', 'Início da consulta no formato AAAA-MM-DDTHH:mm, horário de Brasília, ex.: 2026-12-18T09:30', 'string') }}",
      }),
    }, [1390, 560]);

    no('cancelar', T.ferramenta, 2.2, {
      description:
        'Cancela uma consulta do próprio paciente e libera o horário na agenda. Use só depois de buscar_consulta ' +
        'e de o paciente confirmar com "sim" qual consulta cancelar. Retorna ok: true, ou ok: false com motivo.',
      workflowId: { __rl: true, value: IDS.cancelar, mode: 'id' },
      workflowInputs: mapear({
        id_evento: "={{ $fromAI('id_evento', 'O campo id_evento da consulta, exatamente como veio de buscar_consulta', 'string') }}",
        chat_id: `={{ ${D}.chat_id }}`,
      }),
    }, [1520, 560]);

    no('buscar_consulta', T.ferramenta, 2.2, {
      description:
        'Lista as consultas futuras marcadas por este paciente (identificado automaticamente pelo chat). Não precisa de entrada. ' +
        'Use antes de cancelar ou remarcar, ou quando o paciente perguntar quando é a consulta dele. ' +
        'Retorna total e consultas (id_evento, inicio, inicio_por_extenso, confirmada).',
      workflowId: { __rl: true, value: IDS.buscar, mode: 'id' },
      workflowInputs: mapear({ chat_id: `={{ ${D}.chat_id }}` }),
    }, [1650, 560]);

    no('Responder no Telegram', T.telegram, 1.2, enviarTexto(
      `={{ ${D}.chat_id }}`,
      '={{ $json.output }}',
    ), [1480, 220]);

    no('Avisar erro', T.telegram, 1.2, enviarTexto(
      `={{ ${D}.chat_id }}`,
      `Desculpe, tive um probleminha agora. Pode tentar de novo em instantes? Se preferir, fale com a recepção: ${RECEPCAO}.`,
    ), [1480, 400]);

    liga('Telegram Trigger', 'É clique em botão?');
    liga('É clique em botão?', 'Tratar clique (workflow 03)', 0);
    liga('É clique em botão?', 'Mensagem tem texto?', 1);
    liga('Mensagem tem texto?', 'Dados da mensagem', 0);
    liga('Mensagem tem texto?', 'Pedir texto', 1);
    liga('Dados da mensagem', 'Mostrar digitando');
    liga('Mostrar digitando', 'Aurora');
    liga('Aurora', 'Responder no Telegram', 0);
    liga('Aurora', 'Avisar erro', 1);
    liga('Gemini', 'Aurora', 0, 'ai_languageModel');
    liga('Memória da conversa', 'Aurora', 0, 'ai_memory');
    for (const f of ['consultar_horarios', 'marcar', 'cancelar', 'buscar_consulta']) liga(f, 'Aurora', 0, 'ai_tool');
  },
);

// ---------- 02: lembrete diário ----------

const wfLembrete = workflow(
  IDS.lembrete,
  'Aurora | 02 Lembrete diário',
  'Todo dia às 10h: envia lembrete com botões Confirmar/Cancelar para as consultas de amanhã. Sem consultas, não envia nada.',
  ({ no, liga }) => {
    no('Todo dia às 10h', T.schedule, 1.2, {
      rule: { interval: [{ field: 'days', daysInterval: 1, triggerAtHour: 10, triggerAtMinute: 0 }] },
    }, [0, 300]);
    no('Janela de amanhã', T.code, 2, codigo(codJanelaAmanha), [240, 300]);
    no('Consultas de amanhã', T.gcal, 1.2, {
      operation: 'getAll',
      calendar: agenda,
      returnAll: true,
      options: {
        timeMin: '={{ $json.timeMin }}',
        timeMax: '={{ $json.timeMax }}',
        singleEvents: true,
        orderBy: 'startTime',
      },
    }, [480, 300]);
    no('Preparar lembretes', T.code, 2, codigo(codPrepararLembretes), [720, 300]);
    no('Enviar lembrete', T.telegram, 1.2, {
      chatId: '={{ $json.chat_id }}',
      text: '={{ $json.texto }}',
      replyMarkup: 'inlineKeyboard',
      inlineKeyboard: {
        rows: [{
          row: {
            buttons: [
              { text: 'Confirmar', additionalFields: { callback_data: '=confirmar:{{ $json.id_evento }}' } },
              { text: 'Cancelar', additionalFields: { callback_data: '=cancelar:{{ $json.id_evento }}' } },
            ],
          },
        }],
      },
      additionalFields: { appendAttribution: false },
    }, [960, 300], { onError: 'continueRegularOutput' });
    liga('Todo dia às 10h', 'Janela de amanhã');
    liga('Janela de amanhã', 'Consultas de amanhã');
    liga('Consultas de amanhã', 'Preparar lembretes');
    liga('Preparar lembretes', 'Enviar lembrete');
  },
);

// ---------- 03: resposta aos botões ----------

const DEC = "$('Decidir').first().json";
const textoSe = (campo, padrao) => `={{ $('Decidir').isExecuted ? ${DEC}.${campo} : '${padrao}' }}`;
const naoEncontrei = `Não encontrei essa consulta. Ela pode já ter sido cancelada ou remarcada. Se precisar, fale com a recepção: ${RECEPCAO}.`;

const wfConfirmacao = workflow(
  IDS.confirmacao,
  'Aurora | 03 Resposta aos botões',
  'Chamado pelo workflow 01 quando o paciente clica em Confirmar/Cancelar no lembrete.',
  ({ no, liga }) => {
    no('Clique recebido', T.execTrigger, 1.1, entradas(['callback_id', 'chat_id', 'message_id', 'dados']), [0, 300]);
    no('Interpretar clique', T.code, 2, codigo(codInterpretarClique, { comAgenda: false }), [220, 300]);
    no('Buscar evento', T.gcal, 1.2, {
      operation: 'get',
      calendar: agenda,
      eventId: '={{ $json.id_evento }}',
      options: {},
    }, [440, 300], { onError: 'continueErrorOutput' });
    no('Decidir', T.code, 2, {
      jsCode: codigo(codDecidirClique).jsCode.replace(
        '// ----- lógica deste nó -----',
        `// ----- lógica deste nó -----\nconst RECEPCAO_TXT = '${RECEPCAO}';`,
      ),
    }, [660, 220]);
    no('Ação', T.switch, 3.2, {
      rules: {
        values: ['confirmar', 'cancelar'].map((acao) => ({
          conditions: {
            options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
            conditions: [{
              id: uuid(`confirmacao/acao/${acao}`),
              leftValue: '={{ $json.acao_final }}',
              rightValue: acao,
              operator: { type: 'string', operation: 'equals' },
            }],
            combinator: 'and',
          },
          renameOutput: true,
          outputKey: acao,
        })),
      },
      options: { fallbackOutput: 'extra', renameFallbackOutput: 'outros' },
    }, [880, 220]);
    no('Marcar como confirmada', T.gcal, 1.2, {
      operation: 'update',
      calendar: agenda,
      eventId: '={{ $json.id_evento }}',
      updateFields: { summary: '={{ $json.novo_titulo }}' },
    }, [1100, 80]);
    no('Apagar da agenda', T.gcal, 1.2, {
      operation: 'delete',
      calendar: agenda,
      eventId: '={{ $json.id_evento }}',
      options: { sendUpdates: 'none' },
    }, [1100, 240]);
    no('Responder clique', T.telegram, 1.2, {
      resource: 'callback',
      operation: 'answerQuery',
      queryId: "={{ $('Clique recebido').first().json.callback_id }}",
      additionalFields: { text: textoSe('texto_alerta', 'Não encontrei essa consulta.') },
    }, [1340, 300], { onError: 'continueRegularOutput' });
    no('Atualizar mensagem', T.telegram, 1.2, {
      operation: 'editMessageText',
      messageType: 'message',
      chatId: "={{ $('Clique recebido').first().json.chat_id }}",
      messageId: "={{ $('Clique recebido').first().json.message_id }}",
      text: textoSe('texto_mensagem', naoEncontrei),
      additionalFields: {},
    }, [1560, 300], { onError: 'continueRegularOutput' });
    liga('Clique recebido', 'Interpretar clique');
    liga('Interpretar clique', 'Buscar evento');
    liga('Buscar evento', 'Decidir', 0);
    liga('Buscar evento', 'Responder clique', 1);
    liga('Decidir', 'Ação');
    liga('Ação', 'Marcar como confirmada', 0);
    liga('Ação', 'Apagar da agenda', 1);
    liga('Ação', 'Responder clique', 2);
    liga('Marcar como confirmada', 'Responder clique');
    liga('Apagar da agenda', 'Responder clique');
    liga('Responder clique', 'Atualizar mensagem');
  },
);

// ---------- gravação ----------

const arquivos = {
  '01-agente-telegram.json': wfAgente,
  '02-lembrete-diario.json': wfLembrete,
  '03-resposta-confirmacao.json': wfConfirmacao,
  '10-ferramenta-consultar-horarios.json': wfHorarios,
  '11-ferramenta-marcar.json': wfMarcar,
  '12-ferramenta-cancelar.json': wfCancelar,
  '13-ferramenta-buscar-consulta.json': wfBuscar,
};

mkdirSync(pastaSaida, { recursive: true });
for (const [nome, wf] of Object.entries(arquivos)) {
  writeFileSync(path.join(pastaSaida, nome), `${JSON.stringify(wf, null, 2)}\n`, 'utf8');
  console.log(`gerado: workflows/${nome} (${wf.nodes.length} nós)`);
}
