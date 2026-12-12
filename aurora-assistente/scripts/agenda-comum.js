// Regras de agenda compartilhadas pelos nós Code dos workflows.
// O gerador cola este texto no início de cada nó Code que precisa dele.
// Depende de `DateTime` (Luxon), disponível nos nós Code do n8n.

const TZ = 'America/Sao_Paulo';
const HORARIOS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30',
];
const DURACAO_MIN = 30;
const ANTECEDENCIA_MIN = 60; // não oferece horários a menos de 1h de agora
const LIMITE_DIAS = 90;      // não agenda além de 90 dias
const RE_CHAT_ID = /chat_id:\s*(-?\d+)/;

function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return DateTime.fromObject({ year: ano, month: mes, day: dia }, { zone: TZ });
}

function feriados(ano) {
  const lista = {
    '01-01': 'Confraternização Universal',
    '04-21': 'Tiradentes',
    '05-01': 'Dia do Trabalho',
    '09-07': 'Independência do Brasil',
    '10-12': 'Nossa Senhora Aparecida',
    '11-02': 'Finados',
    '11-15': 'Proclamação da República',
    '11-20': 'Dia da Consciência Negra',
    '12-25': 'Natal',
  };
  const p = pascoa(ano);
  lista[p.minus({ days: 48 }).toFormat('LL-dd')] = 'Carnaval';
  lista[p.minus({ days: 47 }).toFormat('LL-dd')] = 'Carnaval';
  lista[p.minus({ days: 2 }).toFormat('LL-dd')] = 'Sexta-feira Santa';
  lista[p.plus({ days: 60 }).toFormat('LL-dd')] = 'Corpus Christi';
  return lista;
}

// Retorna o motivo de a clínica estar fechada no dia, ou null se abre.
function motivoFechado(dia) {
  if (dia.weekday === 6) return 'sábado (a clínica não atende)';
  if (dia.weekday === 7) return 'domingo (a clínica não atende)';
  const nome = feriados(dia.year)[dia.toFormat('LL-dd')];
  if (nome) return `feriado: ${nome}`;
  return null;
}

function porExtenso(dt) {
  return dt.setZone(TZ).setLocale('pt-BR').toFormat("cccc, dd 'de' LLLL 'de' yyyy");
}

function horaCurta(dt) {
  const t = dt.setZone(TZ);
  return t.minute === 0 ? `${t.hour}h` : `${t.hour}h${t.toFormat('mm')}`;
}

// Converte um evento do Google Calendar em intervalo {ini, fim} (Luxon).
function intervaloDoEvento(ev) {
  if (ev.start && ev.start.date) {
    return {
      ini: DateTime.fromISO(ev.start.date, { zone: TZ }),
      fim: DateTime.fromISO(ev.end.date, { zone: TZ }),
    };
  }
  return {
    ini: DateTime.fromISO(ev.start.dateTime).setZone(TZ),
    fim: DateTime.fromISO(ev.end.dateTime).setZone(TZ),
  };
}

// Só eventos reais que ocupam a agenda (ignora itens vazios do alwaysOutputData).
function eventosQueOcupam(itens) {
  return itens
    .map((i) => i.json)
    .filter((e) => e && e.id && e.start && e.status !== 'cancelled' && e.transparency !== 'transparent');
}

function chatIdDoEvento(ev) {
  const m = String(ev.description || '').match(RE_CHAT_ID);
  return m ? m[1] : null;
}
