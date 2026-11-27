# Painel da Casa — iPad mini 4

Painel doméstico de parede/mesa rodando num **iPad mini 4** antigo: fotos da família em tela cheia, hora/data, previsão do tempo de Boa Vista (RR) e agenda da família do Google Agenda.

Todas as respostas, comentários de código e textos de interface em **português do Brasil**.

## Status

Onde o projeto parou fica em [`STATUS.md`](STATUS.md). **Leia no início e reescreva no fim da sessão.**

## Segredo

A chave do App da Web e a cópia do `Code.gs` já preenchida ficam em `implantacao/`, pasta
ignorada pelo git. O `Code.gs` da raiz vai para o repositório público e **mantém os textos de
exemplo** (`troque-por-uma-senha-longa`, `COLE_AQUI_O_ID_DA_AGENDA`, `COLE_AQUI_O_ID_DA_PASTA`).
Nada de e-mail, ID de agenda, ID de pasta, URL `/exec` ou chave em arquivo versionado: o
repositório é público. Mudança no back-end entra nos dois arquivos.

## Arquivos

| Arquivo | Papel |
|---|---|
| `painel-casa.html` | Página única (HTML + CSS + JS inline) aberta no Safari do iPad. Hospedagem prevista: GitHub Pages. |
| `Code.gs` | Backend em Google Apps Script, publicado como App da Web. Entrega eventos da agenda e fotos do Drive em JSON. |
| `appsscript.json` | Manifesto do Apps Script: fuso, permissões só de leitura e configuração do App da Web. |
| `previa-painel.png` | Captura da versão atual com dados fictícios. |

## Restrição principal: Safari do iOS 15

O iPad mini 4 (chip A8, 2 GB de RAM, tela 2048×1536, ou seja, 1024×768 em CSS) não passa do
**iOS 15.8**, que usa o motor do **Safari 15.6**. Todo o código do front-end precisa rodar nele:

- JavaScript até **ES2021** (`?.`, `??`, `??=`, `replaceAll`, `Promise.any` e campos de classe
  públicos estão liberados). Também funcionam `Array.prototype.at`, `Object.hasOwn` e
  `structuredClone`, que chegaram no Safari 15.4.
- **Proibido:** lookbehind em regex (`(?<=…)` e `(?<!…)`, que só chegou no Safari 16.4 e quebra o
  script inteiro), blocos `static {}` em classe, `Array.prototype.findLast`, `toSorted` e afins.
- CSS: `gap` em flexbox, `inset`, `aspect-ratio`, `:is()`, `:has()` e unidades `dvh` funcionam.
  **Não funcionam:** container queries, CSS aninhado e `@layer`.
- A GPU continua fraca: usar `backdrop-filter` (com prefixo `-webkit-`) só em área pequena e
  preferir fundos semitransparentes. Evitar animações contínuas.
- Memória ainda curta para um Safari aberto o dia todo: manter no máximo cerca de 12 fotos em
  cache, liberar a imagem que saiu de cena e recarregar a página uma vez por dia (já implementado
  às 03:00).
- Checar a sintaxe antes de entregar: `npx acorn --ecma2021 <script extraído>` e um `grep` por
  `(?<=` e `(?<!`, porque o acorn não barra o lookbehind.

O código atual foi escrito para o iPad Mini 2 (iOS 12) e é ES2017. Ele roda no iOS 15 sem
mudança. Não há motivo para reescrever, mas código novo pode usar o que está liberado acima.

## Arquitetura

```
iPad (Safari 15) ──fetch──► Apps Script /exec?key=…            → { eventos[], fotos[ids], geradoEm }
                 ──fetch──► Apps Script /exec?key=…&tipo=foto&id=… → { data: "data:image/jpeg;base64,…" }
                 ──fetch──► api.open-meteo.com (sem chave, CORS liberado)
```

- **Agenda:** `CalendarApp`, IDs listados em `CONFIG.CALENDARIOS`. Hoje só a agenda **Família**. O ID real fica só em `implantacao/Code.gs`; no `Code.gs` público vai um texto de exemplo. Eventos de dia inteiro vêm com `dataIni`/`dataFim` (yyyy-MM-dd, último dia inclusivo); eventos com horário vêm com `inicio`/`fim` em ms desde a época.
- **Fotos:** pasta do Drive (`CONFIG.PASTA_FOTOS`). O script valida se o arquivo pertence à pasta e busca a miniatura do Drive (`drive.google.com/thumbnail?id=…&sz=w1600`) com o token OAuth. Se a miniatura falhar, envia o original desde que tenha até 3 MB. O Google Fotos foi descartado porque a API não permite mais ler o álbum de apps externos.
- **Tempo:** Open-Meteo com `current` (temperatura, sensação, umidade, código WMO, vento, `is_day`) e `daily` com 5 dias (código, máx/mín, probabilidade de chuva). Os códigos WMO são traduzidos na função `wmo()`, que devolve emoji + descrição em PT-BR.
- **Permissões:** o `appsscript.json` declara só `calendar.readonly`, `drive.readonly` e
  `script.external_request`. Sem ele, o Apps Script deduz as permissões do código e pede a Agenda
  com escrita. Código novo que precise de outra permissão quebra até o escopo entrar no manifesto.
- **Segurança:** o App da Web roda como "Executar como: Eu / Qualquer pessoa", protegido por `CONFIG.CHAVE` no parâmetro `key`. URL e chave **não ficam no HTML**: são digitadas uma vez no iPad e salvas no `localStorage` (`casa_cfg`). Por isso o HTML pode ficar num repositório público.
- **Escopo deliberado:** as agendas do trabalho ficam fora, porque o iOS 15 só recebe correções de segurança pontuais e o aparelho fica ligado o tempo todo num lugar comum da casa. Manter assim.

## Comportamento do front-end

- Ciclo a cada 5 s (`ciclo()`): relógio; agenda a cada 10 min; tempo a cada 30 min; foto conforme `cfg.fotoSeg` (padrão 60 s).
- Fotos em ordem embaralhada, com transição cruzada entre duas `div` (`#fotoA`/`#fotoB`) e pré-carregamento via `new Image()`.
- Agenda agrupada em Hoje / Amanhã / "Sábado, 28/11", com no máximo 14 itens. Eventos encerrados somem; eventos de vários dias aparecem com "até dd/mm".
- Modo noturno configurável (padrão 22h–6h): tela preta com hora e temperatura esmaecidas, sem buscar fotos.
- Último resultado da agenda e do tempo guardado no `localStorage` (`casa_dados`, `casa_clima`), para a tela abrir preenchida mesmo sem rede.
- Configuração pelo botão ⚙︎ quase invisível no canto inferior esquerdo: URL, chave, cidade, latitude/longitude (padrão Boa Vista 2.8235, -60.6758), intervalo das fotos e horário do modo noturno.
- Na vertical (`orientation: portrait`), a agenda vai para a parte de baixo.
- Erros aparecem em vermelho, em letra pequena, no canto inferior direito (`#status`).

## Implantação

1. Drive: criar a pasta de fotos e copiar o ID dela.
2. script.google.com: novo projeto → colar `Code.gs` (a cópia de `implantacao/`) → mostrar o manifesto nas configurações e colar o `appsscript.json` → executar `testar()` para autorizar.
3. Implantar → App da Web (Executar como: Eu · Qualquer pessoa) → copiar a URL `/exec`. A cada mudança no código: Gerenciar implantações → Nova versão (a URL continua a mesma).
4. Publicar `painel-casa.html` no GitHub Pages.
5. iPad: Safari → Adicionar à Tela de Início → ⚙︎ → colar URL + chave. Bloqueio Automático em "Nunca" e Acesso Guiado ligado.

## Como testar sem o iPad

- Testes de lógica com **jsdom**, substituindo `window.fetch` por um mock que devolve as respostas do Apps Script e do Open-Meteo. Pré-carregar `casa_cfg` no `localStorage` com `noiteIni === noiteFim` para desativar o modo noturno durante o teste.
- Teste visual com **Playwright** (`page.route` para simular as APIs) em 1024×768 e 768×1024.
- O Chromium aceita sintaxe que o Safari 15 rejeita. A verificação ES2021 com o acorn e o `grep` por lookbehind são obrigatórios.

## Ideias para as próximas versões

- [ ] Validar de ponta a ponta com a conta real (agenda Família + pasta de fotos).
- [ ] Avisos de chuva nas próximas horas (`hourly=precipitation_probability`) em destaque.
- [ ] Contagem regressiva para datas especiais (aniversários, viagens).
- [ ] Legenda da foto (nome do arquivo ou data em que foi tirada).
- [ ] Brilho/escurecimento gradual conforme o horário, além do modo noturno.
- [ ] Cache das miniaturas no Apps Script (CacheService limita a 100 KB por chave; avaliar dividir em pedaços ou usar outra estratégia) para reduzir o tempo de resposta.
- [ ] Indicador de "sem conexão" quando a última atualização ficar velha.
