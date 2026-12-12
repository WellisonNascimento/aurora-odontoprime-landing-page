# Aurora | Assistente de agendamento no Telegram (n8n + Gemini)

Assistente com IA para a clínica **fictícia** Aurora OdontoPrime. Ele conversa pelo Telegram, marca a avaliação inicial, remarca, cancela, tira dúvidas e manda lembrete na véspera, com botões Confirmar e Cancelar.

Tudo roda de graça: n8n Community no Docker, Gemini pelo plano grátis do Google AI Studio, Google Agenda, Telegram e um túnel grátis (cloudflared ou ngrok).

> Use só pacientes e dados fictícios. No plano grátis, o Google pode usar o conteúdo das conversas para melhorar os produtos dele.

## Como funciona

```
Telegram ──> 01 Agente Telegram ──┬─ clique em botão ──> 03 Resposta aos botões ──> Google Agenda
                                  ├─ áudio/foto/figurinha ──> "pode escrever em texto?"
                                  └─ texto ──> Agente (Gemini + memória por chat)
                                                 ├─ consultar_horarios (10)
                                                 ├─ marcar (11)            ──> Google Agenda
                                                 ├─ cancelar (12)
                                                 └─ buscar_consulta (13)

02 Lembrete diário (10h) ──> consultas de amanhã ──> Telegram com botões Confirmar / Cancelar
```

- **Um bot só aceita um webhook.** Por isso só o workflow 01 recebe eventos do Telegram e repassa os cliques nos botões para o 03.
- Os horários vêm sempre da agenda. O `marcar` confere o horário de novo antes de criar o evento, então nunca marca em cima de outra consulta.
- O `chat_id` do paciente fica na descrição do evento. O assistente só lista, cancela ou confirma consultas do próprio chat.
- Expediente: segunda a sexta, de 9h a 18h, em blocos de 30 min, com pausa de 12h a 13h. Não atende fim de semana nem feriado nacional (a Páscoa é calculada, então vale para qualquer ano) e só oferece horários com pelo menos 1h de antecedência.

## Arquivos

| Arquivo | Para quê |
|---|---|
| `docker-compose.yml` | n8n Community com volume persistente e fuso de São Paulo |
| `.env.example` | Modelo do `.env` (sem segredos). O `.env` está no `.gitignore` |
| `contexto-clinica.md` | Fatos da clínica, embutidos no prompt do agente |
| `workflows/01-agente-telegram.json` | Telegram → filtro de não-texto → agente → resposta |
| `workflows/02-lembrete-diario.json` | Lembrete das consultas de amanhã, às 10h |
| `workflows/03-resposta-confirmacao.json` | Botões Confirmar (põe `[confirmada]` no título) e Cancelar (apaga o evento) |
| `workflows/10…13-ferramenta-*.json` | Ferramentas do agente: `consultar_horarios`, `marcar`, `cancelar`, `buscar_consulta` |
| `scripts/` | Gerador dos workflows, validador e testes da lógica de agenda |
| `testes/roteiro.md` | Roteiro de testes com a paciente fictícia "Maria Teste" |

---

## Passo a passo

O que você precisa ter: **Docker Desktop**, uma conta Google, Telegram no celular ou no computador e o **cloudflared** (ou o ngrok). O Node.js é opcional e só serve para regenerar e testar os workflows.

### 1. Criar o bot no Telegram

1. No Telegram, abra o **@BotFather** e mande `/newbot`.
2. Escolha um nome (ex.: `Aurora OdontoPrime Teste`) e um usuário terminado em `bot` (ex.: `aurora_teste_seunome_bot`).
3. O BotFather responde com um **token**. Ele vai no `.env` (passo 6) e na credencial do n8n (passo 8). **Não compartilhe o token.**

### 2. Pegar a chave grátis do Gemini

1. Entre em https://aistudio.google.com/apikey com a sua conta Google.
2. Clique em **Create API key** e copie a chave. Ela vai no `.env` e na credencial do n8n. **Não compartilhe a chave.**

### 3. Criar a agenda "Clínica Teste"

1. Abra o https://calendar.google.com.
2. Na lateral, em **Outras agendas**, clique em **+** e depois em **Criar nova agenda**. Dê o nome **Clínica Teste** e crie.
3. Abra **Configurações** da agenda "Clínica Teste", desça até **Integrar agenda** e copie o **ID da agenda** (algo como `...@group.calendar.google.com`). Ele vai no `.env` como `GOOGLE_CALENDAR_ID`.

### 4. Criar o acesso OAuth do Google (grátis, só na interface do Google)

O n8n precisa de um "cliente OAuth" para acessar a sua agenda.

1. Entre em https://console.cloud.google.com e crie um projeto (ex.: `aurora-n8n`).
2. Vá em **APIs e serviços → Biblioteca**, procure **Google Calendar API** e clique em **Ativar**.
3. Vá em **APIs e serviços → Tela de consentimento OAuth** (ou **Google Auth Platform**):
   - Tipo de usuário: **Externo**. Preencha nome do app e e-mails.
   - Em **Público-alvo / Usuários de teste**, adicione **o seu e-mail**.
4. Vá em **Credenciais → Criar credenciais → ID do cliente OAuth**:
   - Tipo: **Aplicativo da Web**.
   - Em **URIs de redirecionamento autorizados**, coloque `http://localhost:5678/rest/oauth2-credential/callback`. Depois confira se é o mesmo endereço que o n8n mostra como "OAuth Redirect URL" no passo 8.
5. Guarde o **Client ID** e o **Client Secret** num lugar seguro. Eles **não** vão para o repositório nem para o `.env`, só para a credencial do n8n.

> Enquanto o app estiver no modo "Teste", o Google pede para autorizar de novo a cada 7 dias. Se a agenda parar de responder, reconecte a credencial (passo 8).

### 5. Abrir o túnel HTTPS (o Telegram exige HTTPS público)

**Opção A: cloudflared (sem cadastro)**

```powershell
winget install --id Cloudflare.cloudflared
```

```powershell
cloudflared tunnel --url http://localhost:5678
```

Copie o endereço `https://...trycloudflare.com` que aparecer e **deixe essa janela aberta**. O endereço muda a cada vez que você roda o comando. Quando mudar, atualize o `WEBHOOK_URL` no `.env`, rode `docker compose up -d` e desative e ative de novo o workflow 01.

**Opção B: ngrok (endereço fixo grátis)**

Crie uma conta em https://ngrok.com, instale o ngrok, configure o authtoken (seguindo o painel deles) e pegue o seu domínio estático grátis no painel. Depois rode:

```powershell
ngrok http --url=SEU-DOMINIO.ngrok-free.app 5678
```

### 6. Configurar o `.env` e subir o n8n

Dentro da pasta `aurora-assistente/`:

```powershell
Copy-Item .env.example .env
```

Abra o `.env` e preencha `TELEGRAM_BOT_TOKEN`, `GEMINI_API_KEY`, `WEBHOOK_URL` (o endereço do túnel, **sem barra no final**) e `GOOGLE_CALENDAR_ID`.

```powershell
docker compose up -d
```

Abra http://localhost:5678 e crie a conta de dono do n8n. É uma conta local, que fica só na sua máquina.

> O `TELEGRAM_BOT_TOKEN` e o `GEMINI_API_KEY` do `.env` ficam ali só para referência. O n8n não lê chaves de variável de ambiente nesses nós: você cola as chaves nas credenciais (passo 8). O `.env` é usado de verdade para `WEBHOOK_URL` e `GOOGLE_CALENDAR_ID`.

### 7. Importar os workflows

Com o n8n rodando:

```powershell
docker compose exec n8n n8n import:workflow --separate --input=/workflows
```

Recarregue o editor. Devem aparecer 7 workflows chamados "Aurora | ...". A importação pela linha de comando **preserva os IDs**, então as ferramentas do agente e a chamada do 01 para o 03 já chegam ligadas.

> **Prefere importar pela interface** (menu **⋯ → Import from File**)? Nesse caso os IDs mudam e você precisa reapontar, na mão, os 5 nós do workflow 01 que chamam outros workflows: `consultar_horarios`, `marcar`, `cancelar`, `buscar_consulta` e `Tratar clique (workflow 03)`. Em cada um, escolha o workflow certo na lista "Workflow".

### 8. Criar as credenciais e religar os nós (só na interface do n8n)

Os arquivos não trazem credenciais. Crie estas três em **Overview → Credentials → Create** (ou abrindo o nó e escolhendo **Create new credential**):

| Credencial no n8n | O que colar |
|---|---|
| **Telegram API** | Access Token = token do BotFather |
| **Google Gemini(PaLM) Api** | API Key = chave do AI Studio (deixe o Host padrão) |
| **Google Calendar OAuth2 API** | Client ID e Client Secret do passo 4. Clique em **Sign in with Google** e autorize com o mesmo e-mail que você adicionou como usuário de teste |

Depois abra cada nó abaixo, selecione a credencial e **salve o workflow**:

| Workflow | Telegram API | Google Calendar OAuth2 | Gemini |
|---|---|---|---|
| 01 Agente Telegram | Telegram Trigger, Pedir texto, Mostrar digitando, Responder no Telegram, Avisar erro | | Gemini |
| 02 Lembrete diário | Enviar lembrete | Consultas de amanhã | |
| 03 Resposta aos botões | Responder clique, Atualizar mensagem | Buscar evento, Marcar como confirmada, Apagar da agenda | |
| Ferramenta: consultar_horarios | | Eventos na agenda | |
| Ferramenta: marcar | | Conflitos no horário, Criar evento | |
| Ferramenta: cancelar | | Buscar evento, Apagar evento | |
| Ferramenta: buscar_consulta | | Eventos futuros | |

No nó **Gemini**, o modelo configurado é `models/gemini-3.5-flash-lite` (o `gemini-2.5-flash` não está mais disponível para contas novas). Se ele não aparecer na lista ou der erro de cota, escolha outro modelo "flash" que esteja disponível no plano grátis.

### 9. Ativar

- Ative (ou **Publish**, no n8n 2.x) o **01 Agente Telegram** e o **02 Lembrete diário**. Ao ativar o 01, o n8n registra o webhook no Telegram usando o `WEBHOOK_URL`.
- Se a sua versão mostrar o botão **Publish** (n8n 2.x), publique também o 03 e as 4 ferramentas. No n8n 1.x, sub-workflows não precisam ser ativados.

### 10. Testar

Mande "oi" para o seu bot no Telegram. Depois siga o roteiro completo em [`testes/roteiro.md`](testes/roteiro.md).

---

## Mudar textos, preços ou regras

- **Prompt e contexto:** edite o `contexto-clinica.md` ou o prompt dentro de `scripts/gerar-workflows.mjs`. Depois rode:

  ```powershell
  npm install
  ```

  ```powershell
  npm run checar
  ```

  Esse comando regenera os JSONs, valida (JSON válido, nós conectados, sem credenciais) e roda 22 testes da lógica de agenda. Em seguida, importe de novo (passo 7). Reimportar substitui os workflows de mesmo ID e **desfaz a ligação com as credenciais**, então repita o passo 8.
- **Ajuste rápido:** você também pode editar o prompt direto no nó **Aurora** do workflow 01, dentro do n8n. Só lembre que um novo `npm run gerar` sobrescreve essa mudança.

## Problemas comuns

| Sintoma | O que fazer |
|---|---|
| O bot não responde | Veja se a janela do túnel está aberta e se o `WEBHOOK_URL` do `.env` é o endereço atual. Depois de mudar, rode `docker compose up -d` e desative e ative o workflow 01. Confira também em **Executions** se chegou alguma execução |
| Parou de responder depois de testar no editor | Clicar em "Listen for test event" no Telegram Trigger troca o webhook para a URL de teste. Desative e ative o workflow 01 |
| Erro de acesso a `$env` | Confirme que o `docker-compose.yml` tem `N8N_BLOCK_ENV_ACCESS_IN_NODE=false` e recrie o container com `docker compose up -d` |
| Erro 404 ou "calendar not found" | Confira o `GOOGLE_CALENDAR_ID` no `.env` e se a credencial Google é da mesma conta dona da agenda |
| `invalid_grant` / 401 no Google | A autorização expirou (modo Teste, 7 dias). Abra a credencial Google Calendar e clique em **Sign in with Google** de novo |
| Erro 429 / cota no Gemini | O plano grátis limita os pedidos por minuto. Espere um pouco ou escolha outro modelo no nó Gemini. Enquanto isso, o bot responde com a mensagem de erro e o número da recepção |
| O lembrete não chega | Ele só sai para eventos de amanhã que têm `chat_id: ...` na descrição, ou seja, os marcados pelo bot. Rode o 02 na mão com **Execute workflow** para testar |

## Limites desta demonstração

- Só feriados nacionais. Feriados estaduais e municipais de MT não estão na lista.
- O lembrete sai uma vez por dia, às 10h, para as consultas do dia seguinte. Na sexta, ele avisa das consultas de sábado, que não existem: as de segunda não recebem lembrete.
- A memória da conversa guarda as últimas 20 trocas por chat, no próprio n8n.
- Não há confirmação humana antes de marcar ou cancelar: quem confirma é o próprio paciente, na conversa.
