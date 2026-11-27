# STATUS — Painel da Casa

Atualizado em 26/11/2026.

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
- Chave do App da Web em `implantacao/chave.txt`, **trocada em 26/11/2026** porque a primeira
  apareceu numa saída de comando. **Pendente:** colar o novo `implantacao/Code.gs` no
  script.google.com e publicar como nova versão (Gerenciar implantações → editar → Nova versão),
  senão a chave nova não vale. Depois, conferir de novo com `curl`.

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
6. [ ] Configurar o iPad (URL + chave, Bloqueio Automático e Acesso Guiado).

## Fora da forma comum (ainda)

O projeto ainda não tem `docs/decisions/` nem o hook de backup em `scripts/hooks/`.
