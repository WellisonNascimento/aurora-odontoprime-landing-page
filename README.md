# Aurora OdontoPrime

Landing page responsiva para uma clínica odontológica brasileira, feita com React 19, TypeScript, Vite e CSS com design tokens. A interface inclui canvas de partículas com profundidade sutil, revelação no scroll, cards com inclinação 3D, comparador antes/depois, carrossel editorial, FAQ em acordeão e modal acessível de pré-agendamento.

## Executar

Requer Node.js 20.19 ou superior.

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run typecheck  # checagem de tipos
npm run build      # checa tipos e gera dist/
npm run preview    # serve o build de produção localmente
```

## Testar online

A versão compilada é publicada pelo branch `gh-pages`:

https://wellisonnascimento.github.io/aurora-odontoprime-landing-page/

Para atualizar o site após mudanças, execute `npm run build` e publique o conteúdo de `dist/` no branch `gh-pages`.

## Estrutura

```
index.html               metadados, SEO (Open Graph, canonical, JSON-LD)
vite.config.ts           build + injeção automática da CSP
public/                  imagens, favicon, manifest, robots.txt, sitemap.xml
src/
  main.tsx               ponto de entrada
  App.tsx                composição das seções e estado do agendamento
  components/            uma seção por arquivo (Header, Hero, Specialties, BookingDialog…)
  hooks/                 revelação no scroll e posição de rolagem
  data/content.ts        textos, tratamentos, FAQ e relatos
  lib/validation.ts      sanitização, validação e máscara de telefone
  lib/appointment.ts     simulação do serviço de pré-agendamento
  styles/
    tokens.css           cores, tipografia, espaçamento, raios, sombras, movimento
    base.css             reset, layout e utilitários
    ui.css               botões, links, rótulos e títulos reutilizáveis
    header.css · hero.css · sections.css · booking.css
```

Para trocar cores, fontes ou espaçamentos, edite `src/styles/tokens.css`. Para trocar textos, edite `src/data/content.ts`.

## Privacidade e segurança

- O formulário não transmite, registra ou persiste dados. `submitAppointmentRequest` simula uma resposta em memória; o formulário é limpo após a simulação e ao fechar o modal.
- Nenhum dado pessoal ou clínico é salvo em `localStorage`, `sessionStorage` ou cookies. O formulário não solicita informações de saúde.
- Nome, telefone brasileiro com DDD, e-mail e assunto passam por sanitização e validação estrita, com mensagens de erro por campo. O conteúdo do usuário nunca é inserido como HTML.
- O formulário exige consentimento LGPD, inclui campo honeypot e limita tentativas no cliente a três por minuto, com intervalo mínimo entre envios. Esses controles melhoram a experiência, mas não substituem validação, rate limit e monitoramento no servidor.
- As fontes são hospedadas no próprio site (`@fontsource`), sem requisições ao Google Fonts.
- Não existem chaves de API no bundle. Para integrar CRM, e-mail ou agenda, conecte o cliente a um endpoint same-origin, por exemplo `POST /api/leads`, e mantenha URLs privadas, tokens e credenciais somente no backend.
- A Content-Security-Policy é injetada automaticamente no `dist/index.html` pelo plugin em `vite.config.ts`. Como os scripts são servidos como arquivos, `script-src 'self'` basta e não há hash para recalcular. Em produção, configure os mesmos controles também como cabeçalhos HTTP e adicione no servidor `frame-ancestors`, HSTS, `X-Content-Type-Options` e `Permissions-Policy` (estes não funcionam via meta tag).
- O aviso de privacidade pode ser dispensado apenas durante a sessão da página; a preferência não é gravada.

### Integração futura do endpoint

O arquivo `.env.example` descreve variáveis para um servidor Node, não para o bundle Vite. Não renomeie credenciais para `VITE_*`: qualquer variável com esse prefixo pode ser incorporada ao JavaScript público. Antes de ativar um endpoint real, implemente no servidor autenticação interna com o provedor, limites de uso, validação e resposta sem ecoar dados sensíveis.

## Conteúdo demonstrativo

Os textos do carrossel estão identificados como relatos demonstrativos e não devem ser apresentados como avaliações verificadas. Substitua-os por depoimentos reais, verificados e autorizados antes da publicação. As imagens do comparador foram geradas para demonstração e não representam pacientes ou garantem resultados. Fotos de especialidades são hospedadas pelo Pexels e dependem de conexão externa.

Créditos das imagens Pexels usadas na interface:

- Laura Beauty Designer | Brasil: [consulta odontológica](https://www.pexels.com/photo/dentist-holding-dental-model-in-belo-horizonte-clinic-32852534/), [alinhadores](https://www.pexels.com/photo/invisalign-28407749/).
- Kaboompics: [planejamento de cor](https://www.pexels.com/photo/a-dentist-holding-a-dental-shade-guide-in-front-of-a-patient-6627575/), [conversa com paciente](https://www.pexels.com/photo/a-dentist-explaining-to-a-patient-using-a-dental-cast-5355723/).