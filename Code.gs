/**
 * Painel da Casa — servidor no Google Apps Script
 * Entrega ao iPad: eventos da agenda da família + fotos de uma pasta do Drive.
 *
 * Instalação (uma vez só):
 * 1. Acesse script.google.com → Novo projeto → apague o conteúdo e cole este arquivo.
 * 2. Preencha o CONFIG abaixo (chave secreta e ID da pasta de fotos).
 * 3. Configurações do projeto (engrenagem) → marque "Mostrar o arquivo de manifesto
 *    appsscript.json" → no editor, troque o conteúdo do appsscript.json pelo arquivo de
 *    mesmo nome do repositório. Ele fixa o fuso America/Boa_Vista e limita as permissões a
 *    somente leitura (Agenda e Drive) mais o acesso externo para buscar a miniatura.
 * 4. Implantar → Nova implantação → tipo "App da Web"
 *      Executar como: Eu   |   Quem pode acessar: Qualquer pessoa
 *    Autorize o acesso quando o Google pedir e copie a URL que termina em /exec.
 * 5. Teste no navegador: <URL>/exec?key=SUA_CHAVE  → deve aparecer um JSON.
 *
 * Sempre que alterar este código: Implantar → Gerenciar implantações → editar →
 * Versão: "Nova versão" → Implantar (a URL continua a mesma).
 */

var CONFIG = {
  // Invente uma senha longa. Ela será digitada uma vez no iPad.
  CHAVE: 'troque-por-uma-senha-longa',

  // Agendas exibidas no painel: IDs do Google Agenda (Configurações da agenda →
  // Integrar agenda → ID da agenda). A agenda principal da conta usa o próprio e-mail.
  CALENDARIOS: [
    'COLE_AQUI_O_ID_DA_AGENDA@group.calendar.google.com' // Família
  ],

  // ID da pasta do Drive com as fotos: é o trecho final da URL da pasta,
  // ex.: drive.google.com/drive/folders/ESTE_TRECHO_AQUI
  PASTA_FOTOS: 'COLE_AQUI_O_ID_DA_PASTA',

  DIAS_AGENDA: 10,      // quantos dias à frente buscar
  LARGURA_FOTO: 1600,   // largura em pixels enviada ao iPad (a tela dele tem 2048)
  TAMANHO_MAX_ORIGINAL: 3 * 1024 * 1024 // limite de segurança se a miniatura falhar
};

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.key !== CONFIG.CHAVE) return json_({ erro: 'chave inválida' });
  try {
    if (p.tipo === 'foto') return json_(foto_(p.id));
    return json_({
      eventos: eventos_(),
      fotos: listaFotos_(),
      geradoEm: new Date().getTime()
    });
  } catch (err) {
    return json_({ erro: String(err && err.message || err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function eventos_() {
  var tz = Session.getScriptTimeZone();
  var ini = new Date(); ini.setHours(0, 0, 0, 0);
  var fim = new Date(ini.getTime() + CONFIG.DIAS_AGENDA * 86400000);
  var out = [];
  CONFIG.CALENDARIOS.forEach(function (id) {
    var cal = CalendarApp.getCalendarById(id);
    if (!cal) return;
    var cor = cal.getColor();
    cal.getEvents(ini, fim).forEach(function (ev) {
      var item = {
        titulo: ev.getTitle(),
        local: ev.getLocation() || '',
        agenda: cal.getName(),
        cor: cor,
        diaTodo: ev.isAllDayEvent()
      };
      if (item.diaTodo) {
        item.dataIni = Utilities.formatDate(ev.getAllDayStartDate(), tz, 'yyyy-MM-dd');
        // data final exclusiva → guardamos o último dia do evento
        var ultimo = new Date(ev.getAllDayEndDate().getTime() - 86400000);
        item.dataFim = Utilities.formatDate(ultimo, tz, 'yyyy-MM-dd');
        item.inicio = ev.getAllDayStartDate().getTime();
      } else {
        item.inicio = ev.getStartTime().getTime();
        item.fim = ev.getEndTime().getTime();
      }
      out.push(item);
    });
  });
  out.sort(function (a, b) { return a.inicio - b.inicio; });
  return out;
}

function listaFotos_() {
  if (!CONFIG.PASTA_FOTOS || CONFIG.PASTA_FOTOS.indexOf('COLE_AQUI') === 0) return [];
  var it = DriveApp.getFolderById(CONFIG.PASTA_FOTOS).getFiles();
  var ids = [];
  while (it.hasNext()) {
    var f = it.next();
    if (/^image\//.test(f.getMimeType())) ids.push(f.getId());
  }
  return ids;
}

function foto_(id) {
  if (!id) return { erro: 'id ausente' };
  var f = DriveApp.getFileById(id);

  // Só entrega arquivos que estão na pasta configurada
  var pais = f.getParents(), autorizado = false;
  while (pais.hasNext()) { if (pais.next().getId() === CONFIG.PASTA_FOTOS) autorizado = true; }
  if (!autorizado) return { erro: 'não autorizado' };

  // 1ª opção: versão reduzida em JPEG gerada pelo próprio Drive (leve para o iPad)
  var url = 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + CONFIG.LARGURA_FOTO;
  var r = UrlFetchApp.fetch(url, {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  });
  var blob = null;
  if (r.getResponseCode() === 200 && /^image\//.test(r.getHeaders()['Content-Type'] || '')) {
    blob = r.getBlob();
  } else if (f.getSize() <= CONFIG.TAMANHO_MAX_ORIGINAL) {
    // 2ª opção: arquivo original, se for pequeno
    blob = f.getBlob();
  } else {
    return { erro: 'foto grande demais e miniatura indisponível: ' + f.getName() };
  }
  return { id: id, data: 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes()) };
}

/** Rode esta função uma vez pelo editor para autorizar e conferir se está tudo certo. */
function testar() {
  Logger.log('Eventos: %s', JSON.stringify(eventos_().slice(0, 5)));
  var fotos = listaFotos_();
  Logger.log('Fotos na pasta: %s', fotos.length);
  if (fotos.length) {
    var r = foto_(fotos[0]);
    Logger.log(r.erro ? 'Erro na foto: ' + r.erro : 'Primeira foto OK (' + Math.round(r.data.length / 1024) + ' KB)');
  }
}
