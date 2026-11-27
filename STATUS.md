# STATUS — Painel da Casa

Atualizado em 27/11/2026.

## Onde parou

- Primeira versão completa e testada com dados simulados (jsdom + Playwright em 1024×768 e 768×1024).
- **Troca de aparelho em 26/11/2026:** o painel vai rodar num iPad mini 4 com iOS 15.8.8, e não
  mais no iPad Mini 2 com iOS 12. O alvo do front-end passou de ES2017/Safari 12 para
  ES2021/Safari 15 (detalhes no `CLAUDE.md`). O código atual não precisou mudar.
- Em 26/11/2026 o front-end passou no `acorn --ecma2017` e no `--ecma2021`, sem lookbehind em
  regex e sem CSS fora do Safari 15.
- Pasta movida de `~/Downloads` para `~/Claude/Code/painel-casa`. Repositório público
  `4wy7fjvknm-collab/painel-casa`, com commits no e-mail noreply do GitHub (config local).
  O `Code.gs` público e o `CLAUDE.md` foram limpos de e-mail e IDs antes do primeiro commit.
- Chave do App da Web em `implantacao/chave.txt`, trocada em 26/11/2026 porque a primeira
  apareceu numa saída de comando. Nova versão publicada no Apps Script; `curl` confirmou que a
  chave antiga é recusada e a nova entrega agenda e fotos.

## Em andamento: implantação real

1. [x] Criar a pasta de fotos no Drive e anotar o ID (feito em 26/11/2026).
2. [x] Pôr o ID em `implantacao/Code.gs`.
3. [x] Colar no script.google.com e rodar `testar()` (26/11/2026: agenda acessível mas sem eventos até 06/12; 7 fotos JPEG; primeira foto veio como miniatura, 925 KB em base64).
4. [x] Implantar como App da Web e conferir com `curl` (26/11/2026). URL em `implantacao/url.txt`.
   Sem chave ou com chave errada: `chave inválida`. Com a chave: 0 eventos (agenda vazia até
   06/12) e 7 fotos, resposta em cerca de 2,3 s. As 7 fotos vieram como miniatura JPEG de 1600 px
   de largura (119 KB a 1055 KB), em 2 a 4,5 s cada. Um ID fora da pasta é recusado (`não autorizado`).
5. [x] Criar o repositório no GitHub e ligar o GitHub Pages (26/11/2026). Painel em
   https://4wy7fjvknm-collab.github.io/painel-casa/painel-casa.html (HTTP 200).
6. [x] Configurar URL e chave no iPad (27/11/2026). **Painel funcionando de ponta a ponta:**
   hora, tempo, agenda e fotos do Drive no iPad mini 4.
7. [ ] Bloqueio Automático em "Nunca" e Acesso Guiado ligado (a cargo do Falcão).

8. [x] Permissões só de leitura (27/11/2026): `appsscript.json` com `calendar.readonly`,
   `drive.readonly` e `script.external_request`; acesso antigo revogado, `testar()` reautorizado e
   nova versão publicada. `curl` depois disso: chave ausente recusada, 7 fotos listadas e foto
   entregue. Leitura da agenda provada com o evento "Teste do painel" (28/11, 9h), criado pelo
   conector: o script devolveu título, agenda Família, horário 09:00–09:30 e cor `#42D692`.
   Ponto fraco que continua: o código ignora em silêncio uma agenda que não consegue abrir
   (`if (!cal) return`); vale devolver isso como erro no `#status`.

## O que o iPad ensinou (27/11/2026)

- No app da Tela de Início do iOS 15.8, `location.reload()` **não recarrega**. A configuração
  passou a valer na hora, sem recarga (commit `ade3764`). O reload diário das 3h agora usa
  `location.replace(pathname + '?r=…')`. **Ainda não verificado no iPad:** conferir num dia
  seguinte se o painel recarregou de madrugada (o `inicio` da página muda; um jeito simples é
  reparar se a ordem das fotos recomeçou).
- Voltar à Tela de Início não fecha o app: a mesma página com o código antigo continua na
  memória. Para pegar versão nova, fechar pelo seletor de apps.
- O texto de exemplo do campo URL parecia uma URL de verdade e o painel aceitava salvar vazio.
  Agora URL e chave são obrigatórias e a confirmação mostra o fim da URL e o tamanho da chave
  (commit `bc1a5a7`).
- Para passar URL e chave do Mac ao iPad funcionou a Área de Transferência Universal. Copiar com
  `pbcopy` **sempre com `LANG=en_US.UTF-8`**, senão os acentos chegam quebrados.

## Próximas ideias, além das do `CLAUDE.md`

- 3 das 7 fotos são verticais (1600×2133) e a tela horizontal mostra só a faixa do meio. Avaliar
  mostrar a foto inteira com fundo escuro nas laterais.


## Fora da forma comum (ainda)

O projeto ainda não tem `docs/decisions/` nem o hook de backup em `scripts/hooks/`.
