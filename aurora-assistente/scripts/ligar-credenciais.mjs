// Gera cópias dos workflows com as credenciais do SEU n8n já ligadas aos nós.
// As cópias vão para .local/ (fora do git). Os arquivos em workflows/ continuam sem credenciais.
// Uso: node scripts/ligar-credenciais.mjs .local/credenciais.json
// O JSON é uma lista [{ id, name, type }] (só referências; nenhuma chave).

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arqCreds = process.argv[2];
if (!arqCreds) {
  console.error('Uso: node scripts/ligar-credenciais.mjs <credenciais.json>');
  process.exit(1);
}
const creds = JSON.parse(readFileSync(arqCreds, 'utf8'));
const porTipo = Object.fromEntries(creds.map((c) => [c.type, { id: c.id, name: c.name }]));

const CREDENCIAL_DO_NO = {
  'n8n-nodes-base.telegram': 'telegramApi',
  'n8n-nodes-base.telegramTrigger': 'telegramApi',
  'n8n-nodes-base.googleCalendar': 'googleCalendarOAuth2Api',
  '@n8n/n8n-nodes-langchain.lmChatGoogleGemini': 'googlePalmApi',
};

const origem = path.join(raiz, 'workflows');
const destino = path.join(raiz, '.local', 'workflows-com-credenciais');
mkdirSync(destino, { recursive: true });

let faltando = 0;
for (const arq of readdirSync(origem).filter((f) => f.endsWith('.json'))) {
  const wf = JSON.parse(readFileSync(path.join(origem, arq), 'utf8'));
  let ligados = 0;
  for (const no of wf.nodes) {
    const tipo = CREDENCIAL_DO_NO[no.type];
    if (!tipo) continue;
    if (!porTipo[tipo]) {
      console.error(`  falta credencial do tipo ${tipo} (nó "${no.name}" em ${arq})`);
      faltando++;
      continue;
    }
    no.credentials = { [tipo]: porTipo[tipo] };
    ligados++;
  }
  writeFileSync(path.join(destino, arq), `${JSON.stringify(wf, null, 2)}\n`, 'utf8');
  console.log(`${arq}: ${ligados} nó(s) ligados`);
}
if (faltando) process.exit(1);
