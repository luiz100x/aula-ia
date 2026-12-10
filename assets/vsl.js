/* Player da VSL: um toque dá play com som, sem pular, botão no momento certo,
   retenção enviada para o Clarity e back redirect.
   Teste: ?preview=1 mostra o botão · ?t=590 começa o vídeo nesse segundo. */
(function () {
  var C = window.CFG, $ = function (id) { return document.getElementById(id); };
  var v = $("vsl"), capa = $("capa"), retomar = $("retomar"), barra = $("barra"), area = $("areaCta");
  var q = new URLSearchParams(location.search), preview = q.get("preview") === "1", pularPara = +q.get("t") || 0;
  var K = "vsl_" + C.video.versao;
  function ler(k) { try { return localStorage.getItem(K + k); } catch (e) { return null; } }
  function gravar(k, x) { try { localStorage.setItem(K + k, x); } catch (e) {} }

  var mudo = false, salvo = +ler("_pos") || 0, maximo = salvo, ultimoSalvo = 0, travar = false, marcado = {}, ultimoMinuto = 0;

  // o painel pergunta aqui em que ponto a pessoa está
  window.estadoVideo = function () { return { max: maximo, atual: v.currentTime || 0, tocando: !v.paused && !v.ended }; };

  // o vídeo só começa a baixar depois que a página abriu (ou no toque)
  v.preload = "none";
  v.poster = C.video.capa;
  v.src = C.video.src;
  // velocidade de exibição: os segundos do botão e das marcas continuam sendo os do vídeo
  var vel = C.video.velocidade || 1;
  function acelerar() { v.preservesPitch = v.webkitPreservesPitch = true; v.defaultPlaybackRate = vel; if (v.playbackRate !== vel) v.playbackRate = vel; }
  acelerar();
  ["loadedmetadata", "play", "playing", "ratechange"].forEach(function (e) { v.addEventListener(e, acelerar); });
  function adiantar() { if (v.paused && v.readyState === 0) { v.preload = "metadata"; v.load(); } }
  if (document.readyState === "complete") adiantar(); else addEventListener("load", adiantar);
  irParaCheckout($("cta"), C.checkout, "cta_clique");

  function mostrarBotao() {
    if (!area.classList.contains("oculto")) return;
    area.classList.remove("oculto");
    gravar("_botao", "1");
    evento("vsl_botao_apareceu"); marcaPixel("VSL_Botao");
    // com o vídeo rodando, desce a tela só o necessário para o botão aparecer
    if (!v.paused) area.scrollIntoView({ behavior: "smooth", block: "end" });
    if ("IntersectionObserver" in window) {
      var o = new IntersectionObserver(function (x) {
        if (x[0].isIntersecting) { evento("cta_visto"); o.disconnect(); }
      }, { threshold: .6 });
      o.observe(area);
    }
  }
  if (preview || ler("_botao")) mostrarBotao();

  function tocar(de) {
    mudo = false; capa.classList.remove("mudo");
    capa.hidden = true; retomar.hidden = true; $("quadro").hidden = true;
    travar = false;
    if (de !== undefined) {
      maximo = Math.max(maximo, de);
      if (v.readyState >= 1) v.currentTime = de;
      else v.addEventListener("loadedmetadata", function () { v.currentTime = de; }, { once: true });
    }
    v.muted = false;
    var p = v.play();
    if (p) p.catch(function () { capa.hidden = false; });
  }

  if (salvo > 15 && !pularPara) { capa.hidden = true; retomar.hidden = false; evento("retomar_visto"); }
  else if (!preview && !pularPara) {
    // 10/12: 77% não davam play. O vídeo começa sozinho, sem som, com a faixa "toque para ouvir".
    var iconeSom = '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 9l5 6M21 9l-5 6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
    var iconePlay = capa.querySelector(".play").innerHTML;
    v.muted = true; v.setAttribute("muted", ""); v.preload = "auto";
    var faixa = capa.querySelector(".faixa"), textoFaixa = faixa.innerHTML;
    mudo = true;   // antes do play: o aviso "playing" chega antes da promessa
    capa.classList.add("mudo");
    capa.querySelector(".play").innerHTML = iconeSom;
    faixa.innerHTML = "Seu vídeo já começou<br>Toque para ouvir";
    var tentativa = v.play();
    if (tentativa) tentativa.then(function () { evento("vsl_auto_mudo"); }).catch(function () {
      // o navegador barrou: volta para a capa normal com o botão de play
      mudo = false; v.muted = false; v.removeAttribute("muted");
      capa.classList.remove("mudo"); capa.hidden = false; $("quadro").hidden = false;
      capa.querySelector(".play").innerHTML = iconePlay; faixa.innerHTML = textoFaixa;
    });
  }

  $("player").addEventListener("click", function (e) {
    evento("toque_player");
    if (e.target.id === "continuar") { evento("retomar_continuou"); return tocar(salvo); }
    if (e.target.id === "inicio") { evento("retomar_do_inicio"); maximo = 0; salvo = 0; return tocar(0); }
    if (!retomar.hidden) return;
    if (mudo) { evento("vsl_som_ligado"); capa.querySelector(".play").innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z"/></svg>'; return tocar(0); }
    if (!capa.hidden) return tocar(pularPara && v.currentTime < 1 ? pularPara : undefined);
    if (v.paused) tocar(); else { v.pause(); }
  });

  v.addEventListener("pause", function () {
    if (v.ended || mudo) return;
    evento("vsl_pausou");
    capa.hidden = false;
    capa.querySelector(".faixa").textContent = "Toque para continuar";
  });
  v.addEventListener("playing", function () { if (mudo) { $("quadro").hidden = true; return; } capa.hidden = true; $("quadro").hidden = true; evento("vsl_play"); marcaPixel1(); });
  var pixelPlay = 0;
  function marcaPixel1() { if (!pixelPlay++) marcaPixel("VSL_Play"); }
  v.addEventListener("waiting", function () { if (v.currentTime > 1 && !v.seeking) evento("vsl_travou"); });
  v.addEventListener("error", function () { evento("vsl_erro"); });

  // não deixa pular para a frente (controles da tela bloqueada, teclado etc.)
  v.addEventListener("seeking", function () {
    if (!travar && !pularPara && v.currentTime > maximo + 2) v.currentTime = maximo;
  });

  v.addEventListener("timeupdate", function () {
    var t = v.currentTime, d = v.duration || 0;
    if (v.seeking || !d || mudo) return;
    if (t > maximo + 2 && !pularPara) return;
    maximo = Math.max(maximo, t);
    barra.style.width = (100 * t / d) + "%";

    var pct = 100 * maximo / d;
    [25, 50, 75].forEach(function (m) {
      if (pct >= m && !marcado["p" + m]) { marcado["p" + m] = 1; evento("vsl_" + m); clarity("set", "vsl_ate", m + "%"); marcaPixel("VSL_" + m); }
    });
    // começo do vídeo (onde mais se perde) e depois minuto a minuto
    [3, 10, 30].forEach(function (s) { if (maximo >= s) evento("vsl_" + s + "s"); });
    var minuto = Math.floor(maximo / 60);
    if (minuto > ultimoMinuto) {
      for (var i = ultimoMinuto + 1; i <= minuto; i++) evento("vsl_minuto_" + ("0" + i).slice(-2));
      ultimoMinuto = minuto;
      clarity("set", "assistiu_minutos", String(minuto));
    }
    C.marcas.forEach(function (s) {
      if (maximo >= s) evento("vsl_min_" + Math.floor(s / 60) + "m" + ("0" + (s % 60)).slice(-2));
    });
    if (maximo >= C.botaoNoSegundo) mostrarBotao();
    if (maximo >= C.precoNoSegundo && !marcado.preco) { marcado.preco = 1; evento("vsl_preco"); clarity("set", "ouviu_preco", "sim"); marcaPixel("VSL_Preco"); }
    if (Math.abs(t - ultimoSalvo) >= 3) { ultimoSalvo = t; gravar("_pos", Math.floor(t)); }
  });
  v.addEventListener("ended", function () {
    evento("vsl_100"); clarity("set", "vsl_ate", "100%");
    mostrarBotao(); gravar("_pos", 0);
  });

  // --- BACK REDIRECT: apertou voltar, vai para a página "espere" ---
  (function () {
    var ss;
    try { ss = sessionStorage; } catch (e) { return; }
    function ir() {
      if (ss.getItem("br_ok")) return;
      ss.setItem("br_ok", "1");
      evento("apertou_voltar");
      v.pause();
      location.replace(comUtm("espere/"));
    }
    if (preview) return;
    if (ss.getItem("cko") && !ss.getItem("br_ok")) return ir();   // voltou do checkout
    window.addEventListener("pageshow", function (e) { if (e.persisted && ss.getItem("cko")) ir(); });
    var armado = false;
    function armar() {
      // o navegador do celular só respeita o histórico criado depois de um toque
      if (armado || ss.getItem("br_ok")) return;
      armado = true;
      history.pushState({ br: 1 }, "", location.href);
    }
    document.addEventListener("click", armar, true);
    window.addEventListener("popstate", ir);
  })();
})();
