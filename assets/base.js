/* Rastreamento e funções comuns. Carregar depois do config.js.
   <script src="assets/base.js" data-clarity="1"></script>  (Clarity só onde tiver data-clarity) */
(function () {
  var C = window.CFG, me = document.currentScript;
  // inclui os endereços de casa (prévia no celular pelo Wi-Fi), para o teste não sujar o rastreamento
  var local = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|)$/.test(location.hostname);

  // --- UTM: guarda a que chegou e repassa para tudo (Metrito lê no checkout) ---
  var params = new URLSearchParams(location.search);
  ["preview", "t", "eu"].forEach(function (k) { params.delete(k); });
  try {
    if (params.toString()) sessionStorage.setItem("utm", params.toString());
    else params = new URLSearchParams(sessionStorage.getItem("utm") || "");
  } catch (e) {}

  window.comUtm = function (url) {
    if (!url) return url;
    var u = new URL(url, location.href);
    params.forEach(function (v, k) { if (!u.searchParams.has(k)) u.searchParams.set(k, v); });
    return u.toString();
  };

  // --- Pixel do Meta: a base é criada aqui, ANTES da Metrito, para barrar os pixels de outro funil
  //     (CFG.pixelsBloqueados). A Metrito usa esta mesma base quando já existe. Vale só para o navegador. ---
  var metritoLigou = false;
  if (C.pixel && !local && !window.fbq) {
    !(function () {
      var n = window.fbq = function () {
        var acao = arguments[0], id = String(arguments[1]);
        if (/^(init|trackSingle|trackSingleCustom)$/.test(acao) && (C.pixelsBloqueados || []).indexOf(id) > -1) return;
        if (acao === "init" && id === C.pixel) metritoLigou = true;
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      window._fbq = window._fbq || n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      n.disablePushState = true;   // o "voltar" da página mexe no histórico: sem isto o PageView conta de novo
      var s = document.createElement("script");
      s.async = true; s.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(s);
    })();
  }

  // --- Metrito (código oficial do painel; Trackeamento > Site) ---
  if (C.metrito && !local) {
    !(function(t,r,a,c,k,i,n,g){
    a="mtrt";c="script";k=window;i=document;n=new URL(location);g=n.searchParams;
    if(k[a])return;t="/"+a+"tag.js?id="+(g.get(a+"id")||t);n.host="sst."+n.host.replace(/^w{3}./i,"");
    [g.get(a+"url")||n.origin].concat(r).reduce(function(w,x){return w.catch(x?new Promise(function(y,z){
    n=i.createElement(c);n.src=x+t;n.async=!0;n.onload=y;n.onerror=z;
    g=i.getElementsByTagName(c)[0];g.parentNode.insertBefore(n,g)}):
    Promise.reject())},Promise.reject());a=k[a]=function(){a.track?
    a.track.apply(a,arguments):a.queue.push(arguments)};a.ver=1;a.queue=[];
    k.metrito||(k.metrito=a)})(
    C.metrito,["https://api.metrito.com/v2"]);
  }

  // --- Clarity (não grava no teste local) ---
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  if (C.clarity && !local) {
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.clarity.ms/tag/" + C.clarity;
    document.head.appendChild(s);
  }

  // --- Pixel do Meta (o próprio da VSL). A Metrito injeta os pixels dela; o nosso só é ligado
  //     aqui se ainda não estiver ligado, para não contar em dobro. Os nossos eventos vão só
  //     para o nosso pixel (trackSingle), sem sujar o pixel de outro funil. ---
  var fila = [], pronto = false;
  function enviar(tipo, nome) {
    fbq(tipo === "trackCustom" ? "trackSingleCustom" : "trackSingle", C.pixel, nome);
  }
  window.pixelEvento = function (tipo, nome) {
    if (pronto) enviar(tipo, nome); else fila.push([tipo, nome]);
  };
  function ligar() {
    var ja = false;
    try { ja = metritoLigou || fbq.getState().pixels.some(function (x) { return x.id === C.pixel; }); } catch (e) {}
    if (!ja) { fbq("init", C.pixel); fbq("trackSingle", C.pixel, "PageView"); }
    pronto = true;
    fila.splice(0).forEach(function (x) { enviar(x[0], x[1]); });
  }
  if (C.pixel && !local) {
    // espera a Metrito ligar o nosso pixel; se ela não ligar em 8 s, ligamos nós
    var voltas = 0, espera = setInterval(function () {
      voltas++;
      var carregou = window.fbq && window.fbq.getState;
      if (carregou && metritoLigou) { clearInterval(espera); return setTimeout(ligar, 1000); }
      if (voltas < 16) return;
      clearInterval(espera);
      ligar();
    }, 500);
  }

  ["utm_source", "utm_campaign", "utm_medium", "utm_content", "utm_term"].forEach(function (k) {
    if (params.get(k)) clarity("set", k, params.get(k));
  });
  clarity("set", "funil", "vsl-afilia");

  // --- evento: aparece no Clarity (filtro "Eventos personalizados"). Uma vez por visita ---
  var feitos = {}, fila_painel = [];
  function video() {
    var e = window.estadoVideo ? window.estadoVideo() : { max: 0, atual: 0, tocando: false };
    return { max: Math.floor(e.max), atual: Math.floor(e.atual), tocando: e.tocando };
  }
  window.evento = function (nome) {
    if (feitos[nome]) return;
    feitos[nome] = 1;
    clarity("event", nome);
    (window.__eventos = window.__eventos || []).push(nome);
    if (local) console.log("[evento]", nome);
    fila_painel.push({ n: nome, s: video().max });
  };

  // evento também no pixel (serve para público de remarketing; a campanha segue otimizando só compra)
  window.marcaPixel = function (nome) { pixelEvento("trackCustom", nome); };

  // --- em toda página: qual é, quanto carregou, quanto tempo ficou, até onde rolou ---
  var pagina = (me && me.dataset.pagina) || "outra";
  clarity("set", "pagina", pagina);
  evento("pagina_" + pagina);

  var visivel = 0, marcos = [5, 10, 30, 60, 120, 180, 300, 600, 900];
  setInterval(function () {
    if (document.hidden) return;
    visivel++;
    if (marcos.indexOf(visivel) > -1) evento("tempo_" + visivel + "s");
  }, 1000);

  addEventListener("scroll", function () {
    var h = document.documentElement, pct = (h.scrollTop + innerHeight) / h.scrollHeight * 100;
    [50, 90].forEach(function (m) { if (pct >= m && h.scrollHeight > innerHeight * 1.2) evento("rolou_" + m); });
  }, { passive: true });

  // velocidade real no celular de quem entrou (Clarity e painel)
  try {
    var lcp = 0;
    new PerformanceObserver(function (l) { var e = l.getEntries(); lcp = e[e.length - 1].startTime; })
      .observe({ type: "largest-contentful-paint", buffered: true });
    addEventListener("load", function () {
      setTimeout(function () {
        var s = lcp / 1000;
        if (!s) return;
        clarity("set", "carregou_em", s <= 1.5 ? "ate 1,5s" : s <= 2.5 ? "1,5 a 2,5s" : s <= 4 ? "2,5 a 4s" : "mais de 4s");
        evento(s <= 1.5 ? "carga_ate_1s5" : s <= 2.5 ? "carga_ate_2s5" : s <= 4 ? "carga_ate_4s" : "carga_mais_de_4s");
      }, 800);
    });
  } catch (e) {}

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    if (/termos/.test(a.getAttribute("href") || "")) evento("clique_termos");
    if (a.id === "voltar") evento("voltar_quis_ver_video");
    if (a.id === "nao") evento(pagina + "_recusou");
    if (a.id === "zap") evento("clique_whatsapp");
  }, true);

  // --- PAINEL PRÓPRIO (Supabase): quem está agora, até onde assistiu, o que fez. Sem nome, e-mail ou IP. ---
  function guardar(onde, k, v) { try { if (v === undefined) return onde.getItem(k); onde.setItem(k, v); } catch (e) {} return null; }
  var vid, interno = false, assistidos = 0;
  try {
    vid = guardar(sessionStorage, "vid") || (Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
    guardar(sessionStorage, "vid", vid);
    assistidos = +guardar(sessionStorage, "vistos") || 0;
    // abrir uma vez com ?eu=1 marca este aparelho como "nosso": não conta no painel
    var q = new URLSearchParams(location.search);
    if (q.get("eu") === "1") guardar(localStorage, "interno", "1");
    interno = guardar(localStorage, "interno") === "1" || /^teste/.test(params.get("utm_source") || "");
  } catch (e) {}
  var ua = navigator.userAgent;
  var aparelho = /iPhone|iPad/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android" : "Computador";
  var navegador = /Instagram/.test(ua) ? "Instagram" : /FBAN|FBAV|FB_IAB/.test(ua) ? "Facebook" : /CriOS|Chrome/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "outro";

  function mandarPainel() {
    if (!C.supabaseUrl || !C.supabaseChave || local || !vid) return;
    var e = video(), levar = fila_painel.splice(0, 80);
    var p = { v: vid, pagina: pagina, visivel: !document.hidden, tocando: e.tocando && !document.hidden,
      seg_max: e.max, seg_atual: e.atual, seg_assistidos: assistidos, aparelho: aparelho, navegador: navegador,
      versao: C.video.versao, interno: interno, eventos: levar,
      mlid: new URLSearchParams(location.search).get("mlid") };   // a Metrito põe no endereço: serve para cruzar com a venda
    ["utm_source", "utm_campaign", "utm_medium", "utm_content", "utm_term"].forEach(function (k) { p[k] = params.get(k); });
    var cab = { apikey: C.supabaseChave, "Content-Type": "application/json" };
    if (C.supabaseChave.indexOf("eyJ") === 0) cab.Authorization = "Bearer " + C.supabaseChave;
    var falhou = function () { fila_painel = levar.concat(fila_painel); };
    try {
      fetch(C.supabaseUrl + "/rest/v1/rpc/registrar", { method: "POST", keepalive: true, headers: cab, body: JSON.stringify({ p: p }) })
        .then(function (r) { if (!r.ok) falhou(); }, falhou);
    } catch (x) { falhou(); }
  }
  var tique = 0, ultimoPonto = 0;
  setInterval(function () {
    tique++;
    var e = video(), andou = e.tocando && e.atual !== ultimoPonto; ultimoPonto = e.atual;
    if (andou && !document.hidden) { assistidos++; guardar(sessionStorage, "vistos", assistidos); }
    if (tique === 1 || (tique % 10 === 0 && !document.hidden)) mandarPainel();
  }, 1000);
  document.addEventListener("visibilitychange", mandarPainel);
  addEventListener("pagehide", mandarPainel);

  window.irParaCheckout = function (a, url, nome) {
    a.href = comUtm(url);
    a.addEventListener("click", function () {
      try { sessionStorage.setItem("cko", "1"); } catch (e) {}
      clarity("upgrade", nome);          // prioriza a gravação de quem clicou
      evento(nome);
      mandarPainel();
      pixelEvento("track", "InitiateCheckout");
    });
  };
})();
