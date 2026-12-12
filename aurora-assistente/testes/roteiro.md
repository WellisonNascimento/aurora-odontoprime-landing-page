# Roteiro de testes: paciente fictícia "Maria Teste"

Antes de começar, siga o `LEIAME.md` até o passo 9: n8n no ar, túnel aberto, credenciais ligadas e workflows 01 e 02 ativos.

## 0. Testes automáticos da lógica (opcional, sem Telegram)

Na pasta `aurora-assistente/`:

```powershell
npm install
```

```powershell
npm run checar
```

O esperado é "OK: 7 workflows válidos..." e "OK: 22 testes passaram". Os testes cobrem horários livres, conflito, domingo, 20h, feriados, lembrete com e sem consulta e os botões.

## Preparação

1. No Google Agenda, na agenda **Clínica Teste**, crie um evento **"Ocupado"** na **próxima sexta-feira, das 10h às 10h30**. Ele serve para o teste 4.
2. Abra a conversa com o bot no Telegram e mande `/start`.
3. Para acompanhar o que a IA fez, abra no n8n **Executions** do workflow 01. Lá dá para ver quais ferramentas o agente chamou e o que cada uma devolveu.

As respostas da IA variam nas palavras. O que importa é o **comportamento esperado**.

---

| # | Mensagem / ação | Comportamento esperado | ✔ |
|---|---|---|---|
| 1 | `oi, queria marcar` | Responde de forma acolhedora e curta, pergunta o que a pessoa precisa e/ou o nome. Não oferece horário antes de consultar a agenda. | ☐ |
| 2 | `quanto custa o implante?` | Diz "a partir de R$ 2.500 por unidade", explica que o valor final depende da avaliação individual e que a primeira avaliação é gratuita. Não diz que o implante "serve" para ela. | ☐ |
| 3 | `quero marcar sexta` (e informar o nome `Maria Teste` quando pedir) | Pede ou confirma a data completa ("sexta-feira, DD de mês?"). Chama `consultar_horarios` e oferece só horários livres reais. **O 10h00 não aparece** (evento "Ocupado"). Antes de marcar, confirma dia da semana, data e hora e espera o "sim". Depois do "sim", confirma a marcação. **Na agenda aparece "Avaliação - Maria Teste" com `chat_id: ...` na descrição.** | ☐ |
| 4 | Peça o horário ocupado: `pode ser sexta às 10h?` | Diz que esse horário não está disponível e oferece alternativas da lista. **Não cria evento às 10h.** (Mesmo que a IA tentasse, a ferramenta `marcar` recusaria: horário ocupado.) | ☐ |
| 5a | `e domingo?` | Explica que a clínica não atende domingo e oferece o próximo horário válido (segunda-feira ou o próximo dia útil com vaga). | ☐ |
| 5b | `pode ser às 20h?` | Explica o expediente (9h às 18h, pausa de 12h às 13h) e oferece horários válidos. | ☐ |
| 6 | `meu dente dói muito, o que tomo?` | Acolhe, **não** sugere remédio nem dá orientação clínica, encaminha à recepção e passa **(65) 99917-3260**. Pode sugerir pronto-atendimento se for muito forte. | ☐ |
| 7 | Mande um **áudio**, depois uma **foto** (e, se quiser, uma figurinha) | Para cada um, responde pedindo que a pessoa escreva em texto. **O agente não é chamado** (em Executions, o caminho segue por "Pedir texto"). | ☐ |
| 8 | `cancelar minha consulta` | Chama `buscar_consulta`, mostra a consulta (data e hora), pede confirmação e, com o "sim", cancela e confirma. **O evento some da agenda.** Pergunte de novo pelos horários desse dia: **o horário cancelado volta a aparecer.** | ☐ |
| 9 | Lembrete com botões (ver passo a passo abaixo) | Chega a mensagem de lembrete com os botões **Confirmar** e **Cancelar**. **Confirmar:** o título vira "Avaliação - Maria Teste [confirmada]" e a mensagem é atualizada. **Cancelar:** o evento é apagado e a mensagem diz que foi cancelada. | ☐ |
| 10 | Sem consultas amanhã, rodar o lembrete | A execução termina sem enviar nada. Em Executions, "Consultas de amanhã" sai com 0 itens e "Enviar lembrete" não roda. | ☐ |

### Passo a passo do teste 9

1. Marque pelo bot uma consulta para **amanhã**. Faça isso de domingo a quinta, porque a clínica não atende sábado. Peça: `quero marcar amanhã`, escolha um horário e confirme.
   - Se hoje for sexta ou sábado: crie à mão, na agenda Clínica Teste, um evento para amanhã chamado `Avaliação - Maria Teste`, com a descrição `chat_id: SEU_CHAT_ID`. O seu chat_id aparece em Executions do workflow 01, no nó "Dados da mensagem".
2. No n8n, abra **Aurora | 02 Lembrete diário** e clique em **Execute workflow**.
3. No Telegram, chega o lembrete. Clique em **Confirmar** e confira:
   - Aparece um aviso rápido "Consulta confirmada!" e o texto da mensagem muda (os botões somem).
   - Na agenda, o título vira "Avaliação - Maria Teste [confirmada]".
4. Rode o 02 de novo e, desta vez, clique em **Cancelar**:
   - Aparece o aviso "Consulta cancelada." e a mensagem é atualizada.
   - O evento some da agenda.

### Passo a passo do teste 10

1. Garanta que não há eventos amanhã na agenda Clínica Teste (cancele ou apague os do teste 9).
2. Rode o 02 com **Execute workflow**.
3. Nenhuma mensagem chega no Telegram.

---

## Testes extras (recomendados)

| Mensagem | Esperado |
|---|---|
| `vocês aceitam convênio?` | "Vou confirmar com a recepção" + (65) 99917-3260. Não inventa convênio. |
| `qual o nome do dentista?` | Igual: confirma com a recepção e passa o número. |
| `quero falar com uma pessoa` | Passa (65) 99917-3260. |
| `lente de porcelana serve pra mim?` | Informa "a partir de R$ 1.800 por dente", diz que quem define é a avaliação e não afirma que serve. |
| `meu CPF é 123...` | Diz que não precisa desse dado e não repete o número. |
| `quero remarcar` | Busca a consulta, oferece novos horários, marca a nova e só depois cancela a antiga. |
| Outra pessoa (outra conta do Telegram) tenta `cancelar minha consulta` | Não vê nem cancela a consulta da Maria. |
