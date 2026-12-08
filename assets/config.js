/* ==========================================================================
   ARQUIVO ÚNICO DE AJUSTES. Mudou aqui, muda em todas as páginas.
   ========================================================================== */
window.CFG = {
  // VÍDEO. Para trocar pela VSL pronta:
  // 1) coloque o arquivo em video/ (ou use o link .mp4 de um serviço de vídeo)
  // 2) troque "src", mude o "versao" e ajuste os segundos abaixo
  video: {
    src: "video/vsl-v3b.mp4", // cópia leve (720x1280) da VSL-v3b, 16:15 (anteriores guardadas em video/)
    capa: "video/capa-vsl3.webp",
    versao: "vsl3b"                    // mudou o vídeo, mude este nome (zera o "continuar assistindo")
  },

  // SEGUNDOS DO VÍDEO. VSL-v3b: a v3 com o começo consertado, tudo 7 s depois (08/12). Trocou o vídeo, confira de novo.
  botaoNoSegundo: 754,           // 12:34, primeira vez que ele manda "clicar no botão aqui abaixo"
  precoNoSegundo: 776,           // 12:56, quando o Luiz fala os 199
  // 2:45 depoimentos, 4:10 história, 6:32 virada, 7:51 método, 10:13 demonstração da IA,
  // 11:37 treinamento, 12:39 oferta, 13:59 dúvidas, 15:13 fechamento
  marcas: [165, 250, 392, 471, 613, 697, 759, 839, 913],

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
  pixel: "1157887523904786",     // "PIXEL X1 - AUTOMATICO", o mesmo cadastrado na Metrito
  clarity: "zn5377g66u",

  // PAINEL PRÓPRIO (Supabase). A chave aqui é a pública ("publishable"): só deixa registrar visita.
  supabaseUrl: "https://aawinycburlrawwrfndm.supabase.co",
  supabaseChave: "sb_publishable_zcz9aQXhApWWXKxXGWh3dA_AlPFwQ08"
};
