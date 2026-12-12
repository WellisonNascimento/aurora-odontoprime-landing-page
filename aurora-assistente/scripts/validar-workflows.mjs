// Valida os workflows em ../workflows:
// JSON válido, campos obrigatórios, conexões entre nós existentes,
// nenhum nó solto, nenhuma credencial ou chave embutida,
// referências entre workflows válidas e código dos nós Code compilando.
// Uso: node scripts/validar-workflows.mjs

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'workflows');
const arquivos = readdirSync(pasta).filter((f) => f.endsWith('.json')).sort();
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;

const TRIGGERS = new Set([
  'n8n-nodes-base.telegramTrigger',
  'n8n-nodes-base.scheduleTrigger',
  'n8n-nodes-base.executeWorkflowTrigger',
]);
const SEGREDOS = [
  [/\b\d{8,10}:[A-Za-z0-9_-]{35}\b/, 'token do Telegram'],
  [/AIza[0-9A-Za-z_-]{35}/, 'chave Google/Gemini'],
  [/ya29\.[0-9A-Za-z_-]+/, 'token OAuth Google'],
  [/"(access_token|refresh_token|client_secret|apiKey|password)"\s*:/i, 'campo de segredo'],
];

let erros = 0;
const falha = (arq, msg) => { erros++; console.error(`  ERRO [${arq}] ${msg}`); };

const workflows = {};
for (const arq of arquivos) {
  const texto = readFileSync(path.join(pasta, arq), 'utf8');
  try {
    workflows[arq] = { wf: JSON.parse(texto), texto };
  } catch (e) {
    falha(arq, `JSON inválido: ${e.message}`);
  }
}
const idsExistentes = new Set(Object.values(workflows).map(({ wf }) => wf.id));

for (const [arq, { wf, texto }] of Object.entries(workflows)) {
  console.log(`- ${arq}: "${wf.name}" (${wf.nodes?.length ?? 0} nós)`);
  for (const campo of ['id', 'name', 'nodes', 'connections', 'settings']) {
    if (wf[campo] === undefined) falha(arq, `falta o campo "${campo}"`);
  }
  if (!Array.isArray(wf.nodes)) continue;

  const nomes = new Set();
  for (const n of wf.nodes) {
    if (nomes.has(n.name)) falha(arq, `nome de nó repetido: ${n.name}`);
    nomes.add(n.name);
    for (const c of ['id', 'name', 'type', 'typeVersion', 'position', 'parameters']) {
      if (n[c] === undefined) falha(arq, `nó "${n.name}" sem "${c}"`);
    }
    if (n.credentials) falha(arq, `nó "${n.name}" tem credenciais embutidas`);
  }

  // conexões apontam para nós existentes
  const temEntrada = new Set();
  const temSaida = new Set();
  for (const [origem, porTipo] of Object.entries(wf.connections)) {
    if (!nomes.has(origem)) falha(arq, `conexão sai de nó inexistente: ${origem}`);
    for (const [tipo, saidas] of Object.entries(porTipo)) {
      for (const lista of saidas) {
        for (const alvo of lista) {
          if (!nomes.has(alvo.node)) falha(arq, `conexão ${origem} -> ${alvo.node} (nó inexistente)`);
          if (alvo.type !== tipo) falha(arq, `conexão ${origem} -> ${alvo.node} com tipo trocado`);
          temSaida.add(origem);
          if (tipo === 'main') temEntrada.add(alvo.node);
        }
      }
    }
  }

  // nenhum nó solto
  for (const n of wf.nodes) {
    const gatilho = TRIGGERS.has(n.type);
    if (gatilho && !temSaida.has(n.name)) falha(arq, `gatilho "${n.name}" não leva a lugar nenhum`);
    if (!gatilho && !temEntrada.has(n.name) && !temSaida.has(n.name)) falha(arq, `nó solto: ${n.name}`);
    if (!gatilho && !temEntrada.has(n.name) && !(wf.connections[n.name] && Object.keys(wf.connections[n.name]).some((t) => t.startsWith('ai_')))) {
      falha(arq, `nó "${n.name}" não recebe dados de nenhum outro`);
    }
  }
  if (!wf.nodes.some((n) => TRIGGERS.has(n.type))) falha(arq, 'workflow sem gatilho');

  // segredos
  for (const [re, oQue] of SEGREDOS) if (re.test(texto)) falha(arq, `parece conter ${oQue}`);

  // referências entre workflows
  for (const n of wf.nodes) {
    const ref = n.parameters?.workflowId?.value;
    if (ref && !idsExistentes.has(ref)) falha(arq, `nó "${n.name}" chama workflow inexistente: ${ref}`);
  }

  // código dos nós Code compila
  for (const n of wf.nodes.filter((x) => x.type === 'n8n-nodes-base.code')) {
    try {
      new AsyncFunction('$input', '$', 'DateTime', n.parameters.jsCode);
    } catch (e) {
      falha(arq, `código do nó "${n.name}" não compila: ${e.message}`);
    }
  }

  // expressões com chaves balanceadas
  const exprs = [];
  JSON.stringify(wf.nodes, (k, v) => { if (typeof v === 'string' && v.startsWith('=')) exprs.push(v); return v; });
  for (const e of exprs) {
    const abre = (e.match(/\{\{/g) || []).length;
    const fecha = (e.match(/\}\}/g) || []).length;
    if (abre !== fecha) falha(arq, `expressão com {{ }} desbalanceado: ${e.slice(0, 60)}...`);
    for (const trecho of e.matchAll(/\{\{([\s\S]*?)\}\}/g)) {
      try {
        new Function('$json', '$', '$now', '$fromAI', 'DateTime', '$env', `return (${trecho[1]});`);
      } catch (err) {
        falha(arq, `expressão inválida (${err.message}): {{${trecho[1].slice(0, 80)}}}`);
      }
    }
  }
}

if (erros) {
  console.error(`\n${erros} problema(s) encontrado(s).`);
  process.exit(1);
}
console.log(`\nOK: ${arquivos.length} workflows válidos, conectados e sem credenciais embutidas.`);
