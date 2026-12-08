/* Rastreamento e funções comuns. Carregar depois do config.js.
   <script src="assets/base.js" data-clarity="1"></script>  (Clarity só onde tiver data-clarity) */
(function () {
  var C = window.CFG, me = document.currentScript;
  // inclui os endereços de casa (prévia no celular pelo Wi-Fi), para o teste não sujar o rastreamento
  var local = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|)$/.test(location.hostname);

  // --- UTM: guarda a que chegou e repassa para tudo (Metrito lê no checkout) ---
  var params = new URLSearchParams(location.search);
  ["preview", "t"].forEach(function (k) { params.delete(k); });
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

  // --- Pixel do Meta. A Metrito já injeta o pixel dela no site; só instalamos o nosso
  //     se em 5 segundos ele não apareceu, para não contar tudo em dobro. ---
  var fila = [];
  window.pixelEvento = function (tipo, nome) {
    if (window.fbq) fbq(tipo, nome); else fila.push([tipo, nome]);
  };
  function soltarFila() {
    if (!window.fbq) return false;
    fila.splice(0).forEach(function (x) { fbq(x[0], x[1]); });
    return true;
  }
  if (C.pixel && !local) {
    var voltas = 0, espera = setInterval(function () {
      voltas++;
      if (soltarFila()) return clearInterval(espera);
      if (voltas < 10) return;
      clearInterval(espera);
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      fbq("init", C.pixel); fbq("track", "PageView");
      soltarFila();
    }, 500);
  }

  ["utm_source", "utm_campaign", "utm_medium", "utm_content", "utm_term"].forEach(function (k) {
    if (params.get(k)) clarity("set", k, params.get(k));
  });
  clarity("set", "funil", "vsl-afilia");

  // --- evento: aparece no Clarity (filtro "Eventos personalizados"). Uma vez por visita ---
  var feitos = {};
  window.evento = function (nome) {
    if (feitos[nome]) return;
    feitos[nome] = 1;
    clarity("event", nome);
    (window.__eventos = window.__eventos || []).push(nome);
    if (local) console.log("[evento]", nome);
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

  // velocidade real no celular de quem entrou (tag "carregou_em" no Clarity)
  try {
    var lcp = 0;
    new PerformanceObserver(function (l) { var e = l.getEntries(); lcp = e[e.length - 1].startTime; })
      .observe({ type: "largest-contentful-paint", buffered: true });
    addEventListener("load", function () {
      setTimeout(function () {
        var s = lcp / 1000;
        if (s) clarity("set", "carregou_em", s <= 1.5 ? "ate 1,5s" : s <= 2.5 ? "1,5 a 2,5s" : s <= 4 ? "2,5 a 4s" : "mais de 4s");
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

  window.irParaCheckout = function (a, url, nome) {
    a.href = comUtm(url);
    a.addEventListener("click", function () {
      try { sessionStorage.setItem("cko", "1"); } catch (e) {}
      clarity("upgrade", nome);          // prioriza a gravação de quem clicou
      clarity("event", nome);
      pixelEvento("track", "InitiateCheckout");
    });
  };
})();
