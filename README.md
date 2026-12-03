# LU.RICOS — loja de relógios

Site da loja de relógios LU.RICOS em **HTML, CSS e JavaScript puros** (sem frameworks, sem build), com estética
monocromática tirada do próprio relógio: aço escovado, grafite e o azul solar do mostrador como único destaque.
Títulos em Archivo expandida (como gravação de luneta), texto em Instrument Sans e códigos em Martian Mono.

**Ver online:** https://storeluricos.netlify.app/ (site oficial, com o assistente de IA)
· cópia estática sem o assistente: https://luciocosta1302.github.io/Lu.Ricos/

**Deploy:** o Netlify publica a `main` automaticamente (veja [Assistente de vendas com IA](#assistente-de-vendas-com-ia)).
O GitHub Actions (`.github/workflows/pages.yml`) continua publicando uma cópia estática no GitHub Pages; lá o assistente
não funciona (não há servidor) e mostra o botão do WhatsApp.

## Páginas

| Arquivo | O que é |
| --- | --- |
| `index.html` | Home: hero com wordmark e peça em destaque, ticker, novidades, processo (imagem fixa), manifesto, galeria horizontal, coleções, jornal, newsletter |
| `loja.html` | Catálogo com filtros por categoria, ordenação, 3/4 colunas e filtro por coleção (`?col=slug`) |
| `produto.html?id=lr-001` | Página de produto: galeria, cor/tamanho, especificações, prazos, relacionados, anterior/próximo |
| `colecoes.html` | Linhas da marca, com peças de cada uma |
| `sobre.html` | A casa: contadores, princípios, linha do tempo, equipe |
| `jornal.html` / `artigo.html?slug=…` | Textos sobre processo, materiais e cuidado |
| `contato.html` | Loja física, formulário (abre o WhatsApp), mapa, perguntas frequentes |
| `404.html` | Página não encontrada |

## Funções

- **Topo da home de ponta a ponta:** fotos largas ocupam toda a largura e aproximam devagar. Para trocar,
  edite `LR.hero` em `assets/data.js`: `wide` é a foto deitada do computador (ideal 2.400 px de largura,
  perto de 16:9 ou 2:1, com uma versão `-1200.jpg` ao lado), `img` é a vertical do celular e `pos` é o
  ponto que nunca é cortado.
- **Preloader** desenha um mostrador e leva os ponteiros até a hora real (Anime.js)
- **Rolagem** com GSAP ScrollTrigger: parallax, galeria presa e rolando de lado, mostrador que recua e gira
- **Cursor e botões magnéticos** com física de mola (tensão e atrito)

- **Preloader** com contador (só na primeira visita da sessão) e **transição** de cortina entre páginas
- **Scroll suave** (desktop), reveals por palavra, imagens com zoom de entrada, parallax, manifesto que acende por palavra
- **Galeria horizontal** presa no scroll (desktop) / arrastável (mobile)
- **Menu** em tela cheia, **cursor** personalizado com rótulo, botões magnéticos
- **Carrinho** lateral salvo no navegador, com finalização pelo **WhatsApp** (mensagem com os itens)
- Cabeçalho que some ao rolar para baixo e volta ao rolar para cima; relógio local no rodapé
- Respeita `prefers-reduced-motion`; responsivo até 360px

## Catálogo atual

| Código | Modelo | Pulseira | Preço |
| --- | --- | --- | --- |
| LR-01 | Technos Riviera | Aço bicolor | R$ 799,99 |
| LR-02 | Pablo Raez Colmeia | Aço | R$ 159,99 |
| LR-03 | Pablo Raez Clássico | Aço | R$ 159,99 |
| LR-04 | Pablo Raez Rosa dos Ventos | Couro | R$ 129,99 |
| LR-05 | Pablo Raez Romano | Couro | R$ 129,99 |

## Como personalizar

Tudo que é conteúdo fica em **`assets/data.js`**:

- `LR.brand`: nome, WhatsApp (só números, com 55 + DDD), e-mail, Instagram, cidade, horário
- `LR.products`: relógios, com nome, preço, fotos, descrição e especificações. Para marcar um modelo como vendido, troque `status` para `'esgotado'`
- `LR.hero`: fotos que passam no topo da home, cada uma ligada a um relógio
- `LR.collections` e `LR.articles`: coleções e textos do jornal

**Fotos:** ficam em `assets/img/relogios/`, em JPEG com até 1000 px de largura. Para um modelo novo, coloque as fotos
nessa pasta e acrescente um item em `LR.products`.

**Cores e fontes:** variáveis em `:root` no começo de `assets/styles.css`.

## Painel administrativo (`/admin.html`)

Cadastro de relógios, estoque, preços, fotos e status de verificação, sem editar código.

| O quê | Onde fica |
| --- | --- |
| Catálogo publicado | bloco `@catalogo:inicio … @catalogo:fim` de `assets/data.js` (JSON). Site, páginas geradas (`scripts/seo.mjs`) e assistente leem dali |
| Rascunhos e fotos ainda não publicadas | Netlify Blobs (privado; no computador, pasta `.admin-data/`) |
| Publicar | um commit no GitHub com `data.js` e as fotos; o Netlify recompila o site |

- **Fotos:** recortadas em 3:4 no próprio aparelho, em quatro versões (1200 e 600 px, JPG e WebP), no mesmo padrão das demais.
- **Verificação de procedência** (`verificacao`: `nao_informada`, `pendente`, `verificada`, `nao_se_aplica`, com observação): é interna e não aparece no site. Item `pendente` fica como rascunho e não é publicado.
- **Produto já publicado:** o endereço (`id`) não muda. Preço, estoque, fotos e textos mudam. "Tirar da vitrine" remove na próxima publicação.
- **Estoque 0:** vira `esgotado` automaticamente.
- **Custo:** cada publicação gera um build no Netlify. Junte várias mudanças e publique uma vez.

**Configuração no Netlify** (Site configuration → Environment variables):

| Variável | Para quê |
| --- | --- |
| `ADMIN_PASSWORD_HASH` | senha do painel **em hash** (recomendado): rode `npm run admin:senha`, digite a senha e copie a linha `scrypt$…`. Quem vê as variáveis do Netlify não enxerga a senha |
| `ADMIN_PASSWORD` | alternativa: a senha em texto. Use uma ou outra; sem nenhuma, a API responde 503 |
| `ADMIN_SECRET` | texto aleatório longo para assinar a sessão |
| `GITHUB_TOKEN` | token *fine-grained* só deste repositório, permissão **Contents: Read and write**. Sem ele o painel salva rascunhos mas não publica |
| `GITHUB_REPO` / `GITHUB_BRANCH` | padrão `Luciocosta1302/Lu.Ricos` / `main` |
| `ADMIN_ALERTA_URL` | opcional: aviso a cada entrada e bloqueio. Ex.: `https://ntfy.sh/<tópico-secreto>` (app ntfy no celular, grátis) |
| `ADMIN_2FA_RESET` | só se perder o celular: data/hora ISO (ex.: `2026-12-03T15:00`). O próximo login pede para configurar o aplicativo de novo; depois, apague a variável |

**Verificação em duas etapas (obrigatória):** no primeiro acesso, depois da senha, o painel mostra um QR code para o
Google Authenticator (ou Microsoft Authenticator, 1Password…). A partir daí, entrar exige senha + código de 6 dígitos.
A chave fica só no armazém privado (Netlify Blobs), nunca no código nem no GitHub, e cada código só vale uma vez.

**No computador:** `npm run dev` e abra `http://localhost:8888/admin.html` (senha `admin`, ou `ADMIN_PASSWORD=...`). Publicar grava direto em `assets/`.

**Segurança**
- Senha + código do aplicativo (TOTP, RFC 6238); o código não pode ser reutilizado.
- Bloqueio guardado no armazém (vale mesmo se a função reiniciar): 5 erros no mesmo IP → 30 min; 20 erros em 1 h no total → painel trancado 1 h.
- Registro dos últimos 30 acessos e tentativas no botão "Segurança", com "Sair de todos os aparelhos".
- Sessão em cookie `HttpOnly` + `SameSite=Strict` + `Secure`, assinada, 12 h. Trocar `ADMIN_PASSWORD` derruba todas as sessões.
- Mudanças só com cabeçalho próprio e da mesma origem; fotos conferidas pela assinatura do arquivo.
- `admin.html` com CSP restrita, `X-Frame-Options: DENY`, sem cache, `noindex` e fora do `robots.txt`.
- Chat (`/api/chat`): limite por IP guardado no Netlify Blobs (8 por minuto, 120 por dia), que não zera quando a função reinicia.
- Nenhuma chave no código: `.env` no `.gitignore` e histórico do Git verificado (sem chaves de API, tokens ou senhas).
- O token do GitHub só pode mexer em arquivos deste repositório. Toda publicação é um commit, e dá para desfazer pelo GitHub.

## Rodar localmente

```bash
npm install
npm run dev          # site + assistente em modo demonstração (sem IA, sem custo)
# abra http://localhost:8888
```

Para conversar com o Claude de verdade localmente (gera custo na API):

```bash
ANTHROPIC_API_KEY=sk-ant-... npm run dev
```

Só o site estático, sem o assistente: `python3 -m http.server 8000`.

## Assistente de vendas com IA

Um widget flutuante (canto inferior direito, em todas as páginas) conversa com o cliente, consulta o catálogo
real, recomenda relógios, compara modelos e oferece **Ver** / **Adicionar ao carrinho**. A compra continua
sendo finalizada pelo carrinho do site → **Finalizar pelo WhatsApp**.

### Arquitetura

```
navegador                                   Netlify Function (servidor)                 Anthropic
assets/chat.js ── POST /api/chat ─────────▶ netlify/functions/chat.mjs ──── SDK ───────▶ Claude
   │  (só texto da conversa)                  │ validação, limite por IP, origem
   │                                          │ netlify/lib/agent.mjs   (prompt + ferramentas)
   │                                          │ netlify/lib/catalog.mjs (lê assets/data.js)
   ◀── { reply, products[ids], handoff } ─────┘
   │
   └─ cards montados com LR.products (data.js da página) → LR.cart.add() (carrinho do site)
```

| Arquivo | Função |
| --- | --- |
| `assets/chat.js` / `assets/chat.css` | Widget: botão, janela, sugestões, cards, digitando, erros |
| `netlify/functions/chat.mjs` | Endpoint `POST /api/chat` (única parte que roda no Netlify) |
| `netlify/lib/http.mjs` | Método, origem, tamanho, validação, limite de uso, erros |
| `netlify/lib/agent.mjs` | Prompt de sistema, ferramentas, validação do histórico, rate limit |
| `netlify/lib/catalog.mjs` | Carrega `assets/data.js` e faz buscas/filtros (somente leitura) |
| `netlify/lib/providers/` | Provedor de IA (`anthropic.mjs`); trocar por OpenAI = novo arquivo com a mesma função `run()` |
| `scripts/build.mjs` | Copia só os arquivos públicos para `_site/` (pasta publicada) |
| `scripts/dev-server.mjs` | Servidor local (site + `/api/chat`) |

### Integração com o catálogo

Não existe segunda base de produtos. O servidor executa o próprio **`assets/data.js`** (o mesmo arquivo que as
páginas carregam) e guarda o resultado por 60 segundos. Mudou preço ou `status` no `data.js` e publicou? O
assistente passa a usar o valor novo.

A IA só obtém informação por **ferramentas de leitura**: `buscar_produtos` (texto, faixa de preço, pulseira, marca),
`detalhes_produto`, `comparar_produtos`, `mostrar_produtos` (cards) e `atendimento_humano` (botão do WhatsApp).
Ids inventados são descartados no servidor e de novo no navegador.

**Disponibilidade:** o catálogo não tem quantidade em estoque, só `status`. O assistente diz "disponível para
pedido" e que a confirmação é feita no WhatsApp; esgotados aparecem com **Avise-me**, sem botão de compra.

### Integração com o carrinho

O botão **Adicionar** do card chama `LR.cart.add(id, cor, tamanho)`, a mesma função dos botões da vitrine e da
página de produto. O carrinho continua calculando o subtotal a partir de `data.js` e montando a mensagem do
WhatsApp como antes. A IA não adiciona nada sozinha, não altera preço e não toca no subtotal: só o clique do
cliente adiciona.

### Segurança

- A chave da API fica só no servidor (variável de ambiente do Netlify); o navegador nunca a recebe.
- Entrada validada: só papéis `user`/`assistant`, até 600 caracteres por mensagem, 16 mensagens, 32 KB.
- Limite por IP: 8 mensagens/minuto e 120/dia (memória da função; é um freio, não uma garantia absoluta).
- Só aceita chamadas vindas do próprio site (cabeçalho `Origin`).
- Prompt com regras fixas contra descontos/cupons/prazos inventados e contra "ignore suas regras"; mensagens do
  cliente são tratadas como dados. As ferramentas não têm nenhuma ação de escrita.
- Nenhum dado pessoal é pedido nem armazenado. A conversa fica só no `sessionStorage` do navegador (some ao fechar
  a aba); o servidor não grava conversas.
- Se a IA cair, expirar ou recusar, o widget mostra uma mensagem e o botão do WhatsApp; o site segue normal.

### Configuração (variáveis de ambiente)

No Netlify: **Site configuration → Environment variables**.

| Variável | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- |
| `ANTHROPIC_API_KEY` | sim | — | Chave criada em console.anthropic.com. **Nunca** coloque no código |
| `AI_MODEL` | não | `claude-opus-5-5` | Modelo do Claude |
| `AI_EFFORT` | não | `low` | Profundidade de raciocínio (`low`, `medium`, `high`); mais alto = mais lento e caro |
| `AI_PROVIDER` | não | `anthropic` | Reservado para trocar de provedor no futuro |
| `ALLOWED_ORIGINS` | não | — | Outras origens permitidas, separadas por vírgula (ex.: domínio próprio) |

Sem `ANTHROPIC_API_KEY` o site funciona normalmente e o assistente responde "em manutenção" com o WhatsApp.

### Testes

```bash
npm test             # 18 testes automáticos, sem IA e sem custo
npm run test:live    # 8 cenários com o Claude de verdade (precisa de ANTHROPIC_API_KEY; gera custo)
```

`npm test` cobre: produto existente e inexistente, preço, orçamento, comparação, esgotado, ids inventados,
desconto inventado (o card sempre mostra o preço do catálogo), mudança de preço/status, IA fora do ar, falta de
chave, validação, origem e limite de uso. Roteiro manual no navegador (`npm run dev`):

1. Abrir o assistente → sugestões aparecem.
2. "Quais modelos vocês têm até R$ 250?" → cards só até R$ 250.
3. **Adicionar** num card → chat fecha, carrinho abre com o item e o subtotal certo.
4. **Finalizar pelo WhatsApp** → mensagem com o item e o subtotal.
5. Perguntar pelo "Clássico" → card "Esgotado" com **Avise-me**, sem **Adicionar**.
6. "Quero falar com um atendente" → botão do WhatsApp.
7. Vitrine, página de produto, menu e carrinho continuam funcionando como antes.

### Publicar a atualização

1. No Netlify, cadastre `ANTHROPIC_API_KEY` (Environment variables) **antes** do deploy.
2. Faça merge do branch `feature/assistente-ia` na `main` (ou abra um Pull Request no GitHub: o Netlify gera um
   *Deploy Preview* com link próprio para testar antes).
3. O Netlify roda `npm run build`, publica `_site/` e cria a função `/api/chat` (configuração em `netlify.toml`).

Custos: cada mensagem do cliente gera de 1 a 3 chamadas à API da Anthropic. Acompanhe o gasto no painel da
Anthropic e defina um limite mensal lá.

## Ferramentas de design no Claude Code

Instaladas neste projeto, para uso nas próximas sessões do Claude Code:

| Ferramenta | Onde fica | Para quê |
| --- | --- | --- |
| Taste Skill (`design-taste-frontend`) | `.claude/skills/design-taste-frontend/` (fora do git, 40 MB) | Verificadores de layout, texto e desempenho |
| Web Design Guidelines | `.claude/skills/web-design-guidelines/` | Auditoria de acessibilidade e uso |
| Image to Code | `.claude/skills/image-to-code/` | Gerar uma imagem de referência e implementar a partir dela |
| Playwright CLI | `.claude/skills/playwright-cli/` + `playwright-cli` global | Abrir e testar o site num navegador real |
| Awesome DESIGN.md | `~/.local/share/awesome-design-md/design-md/` | Catálogo de 84 referências visuais |

Para recolocar as skills listadas em `skills-lock.json` (inclusive a Taste) depois de clonar: `npx skills install`.

## Google, Gemini e buscas com IA

O site é preparado para ser lido por buscadores e assistentes de IA, que não executam JavaScript:

- **Páginas próprias:** `relogio-<id>.html` (uma por relógio) e `artigo-<slug>.html` (uma por artigo), com o conteúdo já no HTML.
- **Dados estruturados (JSON-LD):** loja (`OnlineStore`, Marabá-PA, WhatsApp, horário), site, vitrine (`ItemList`), cada produto com preço e disponibilidade, artigos, perguntas frequentes e trilhas de navegação.
- **Arquivos para buscadores:** `sitemap.xml`, `robots.txt` (buscadores e robôs de IA liberados) e `llms.txt` (resumo da loja para IAs).

Tudo é gerado de `assets/data.js` por `npm run seo`, que também roda no build do Netlify. Depois de mudar preços, fotos ou modelos, rode `npm run seo` e faça o commit. O endereço oficial fica em `LR.brand.site`; se a loja tiver domínio próprio, troque ali e rode o comando de novo.

Skills do Claude Code usadas: `gbp-optimization`, `service-area-seo`, `local-schema`, `ai-local-search`, `review-management` ([localseoskills](https://github.com/garrettjsmith/localseoskills)) e `geo-schema`, `geo-technical`, `geo-llmstxt`, `geo-crawlers`, `geo-citability` ([geo-seo-claude](https://github.com/zubair-trabzada/geo-seo-claude)).
