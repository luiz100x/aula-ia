/* ==========================================================================
   ARQUIVO ÚNICO DE AJUSTES. Mudou aqui, muda em todas as páginas.
   ========================================================================== */
window.CFG = {
  // VÍDEO. Para trocar pela VSL pronta:
  // 1) coloque o arquivo em video/ (ou use o link .mp4 de um serviço de vídeo)
  // 2) troque "src", mude o "versao" e ajuste os segundos abaixo
  video: {
    src: "video/vsl-curta.mp4", // cópia leve (720x1280) da VSL curta, 10:15
    capa: "video/capa-curta.webp",
    velocidade: 1.3,                   // acelera no navegador, sem refazer o vídeo (voz sem afinar). 1 = normal
    versao: "vsl-curta"                // mudou o vídeo, mude este nome (zera o "continuar assistindo")
  },

  // SEGUNDOS DO VÍDEO. VSL curta (08/12). Trocou o vídeo, confira de novo.
  botaoNoSegundo: 509,           // 8:29, ele diz "clicar no botão aqui abaixo" (pedido do Luiz em 08/12)
  precoNoSegundo: 515,           // 8:35, ele diz "apenas o valor de R$ 199"
  // 1:38 depoimentos, 3:00 história, 4:21 virada, 5:16 método, 6:41 demonstração,
  // 8:04 treinamento, 8:30 oferta, 9:02 dúvidas, 9:53 fechamento
  marcas: [98, 180, 261, 316, 401, 484, 510, 542, 593],

  // CHECKOUT (AttractPay, link de afiliado do Luiz)
  checkout: "https://checkout.attractpay.com.br/afilia-199?affiliate=-UjBsB2FKU",

  // BACK REDIRECT (quem aperta voltar). true = oferece R$ 149; false = mantém R$ 199
  voltaComDesconto: true,
  checkoutVolta: "https://checkout.attractpay.com.br/afilia149?affiliate=-UjBsB2FKU",

  // BOTÕES DO UPSELL (produto próprio do Luiz, ainda não criado)
  checkoutUpsell: "",            // colar o link quando o produto existir
  checkoutDownsell: "",
  whatsappAcesso: "",            // ex.: https://wa.me/55...

  // RASTREAMENTO
  metrito: "MTC-N7AKTKW",        // container da Metrito (Trackeamento). Ligado na AttractPay em 07/12
  pixel: "1713306610422881",     // "VSL Afiliado Luiz100x", só desta VSL (conta 02 - Escala). Cadastrar na Metrito
  // Pixels que a Metrito liga no site mas que NÃO são desta página (08/12, pedido do Luiz).
  // 1157887523904786 = "PIXEL X1 - AUTOMATICO", do funil de WhatsApp. Para voltar a usar: deixar a lista vazia [].
  pixelsBloqueados: ["1157887523904786"],
  clarity: "zn5377g66u",

  // PAINEL PRÓPRIO (Supabase). A chave aqui é a pública ("publishable"): só deixa registrar visita.
  supabaseUrl: "https://aawinycburlrawwrfndm.supabase.co",
  supabaseChave: "sb_publishable_zcz9aQXhApWWXKxXGWh3dA_AlPFwQ08"
};
