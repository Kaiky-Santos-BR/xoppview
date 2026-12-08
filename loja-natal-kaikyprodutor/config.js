// =========================================================================
// CONFIGURAÇÃO DA LOJA — PRIMEKEY DIGITAL (KEYS, ASSINATURAS & DIGITAIS)
// Edite apenas os campos abaixo para personalizar sua chave PIX e contatos!
// =========================================================================

window.STORE_CONFIG = {
  storeName: "PrimeKey Digital",
  tagline: "Keys Originais, Assinaturas & Produtos Digitais",

  // 1. DADOS DO PIX (obrigatório para gerar QR Code e Copia e Cola reais)
  // Pode ser seu e-mail, CPF, telefone (+55...) ou chave aleatória:
  pixKey: "kaikyv387@gmail.com",
  pixMerchantName: "PRIMEKEY DIGITAL", // Máximo 25 letras, sem acentos
  pixMerchantCity: "SAO PAULO",        // Máximo 15 letras, sem acentos

  // 2. CONTATOS DE ATENDIMENTO E RECEBIMENTO DE COMPROVANTE
  // WhatsApp no formato internacional sem espaços/traços: 55 + DDD + número
  whatsappNumber: "5512982155220",
  supportEmail: "kaikyv387@gmail.com",
  discordUrl: "",    // Opcional: ex. "https://discord.gg/seuservidor"
  instagramUrl: "",  // Opcional: ex. "https://instagram.com/kaikyprodutor"

  // 3. DATA FINAL DA PROMOÇÃO DE NATAL
  promoEndDate: "2026-12-25T23:59:59-03:00",

  // 4. CATÁLOGO DE JOGOS (Top 10 mais vendidos — preços otimizados p/ PIX direto)
  products: [
    {
      id: "batman-arkham-collection",
      title: "Batman: Arkham Collection",
      subtitle: "3 Jogos Completos (Asylum + City + Knight + Season Pass)",
      platform: "Steam",
      region: "Global (Sem VPN)",
      delivery: "Key Original Steam",
      oldPrice: 372.15,
      price: 36.90,
      badge: "MAIS VENDIDO 🎄",
      featured: true,
      image: "assets/capa_batman_arkham.jpg",
      gradient: "linear-gradient(135deg, #1e293b 0%, #7f1d1d 100%)",
      highlights: [
        "3 jogos AAA originais e vitalícios na sua conta Steam",
        "Ativação direta no Brasil sem precisar de VPN",
        "Economia de 90% em relação à loja oficial"
      ]
    },
    {
      id: "dark-souls-remastered",
      title: "Dark Souls: Remastered",
      subtitle: "Xbox One & Xbox Series X|S • Código Oficial 25 Dígitos",
      platform: "Xbox",
      region: "Global (Sem VPN)",
      delivery: "Key 25 Dígitos Xbox",
      oldPrice: 248.08,
      price: 35.90,
      badge: "86% OFF 🔥",
      featured: true,
      image: "assets/capa_dark_souls.jpg",
      gradient: "linear-gradient(135deg, #14532d 0%, #451a03 100%)",
      highlights: [
        "Código original de 25 dígitos (NÃO é conta compartilhada)",
        "Funciona no Xbox One e Xbox Series X|S",
        "Resgate direto na sua conta brasileira sem VPN"
      ]
    },
    {
      id: "resident-evil-4",
      title: "Resident Evil 4 (PC)",
      subtitle: "Dublado e Legendado em Português-BR • Steam",
      platform: "Steam",
      region: "Brasil / LATAM (Sem VPN)",
      delivery: "Key Original Steam",
      oldPrice: 169.00,
      price: 62.90,
      badge: "DESTAQUE NATAL 🎁",
      featured: true,
      image: "assets/capa_resident_evil_4.jpg",
      gradient: "linear-gradient(135deg, #450a0a 0%, #1c1917 100%)",
      highlights: [
        "Um dos jogos mais aclamados do PC com 63% OFF",
        "Key original vitalícia direto na sua Steam brasileira",
        "Áudio e legendas em Português-BR"
      ]
    },
    {
      id: "sonic-x-shadow-generations",
      title: "Sonic X Shadow Generations",
      subtitle: "2 Campanhas Completas • Presente Perfeito de Natal",
      platform: "Steam",
      region: "Global (Sem VPN)",
      delivery: "Key Original Steam",
      oldPrice: 209.90,
      price: 59.90,
      badge: "71% OFF ⚡",
      featured: true,
      image: "assets/capa_sonic_shadow.jpg",
      gradient: "linear-gradient(135deg, #1d4ed8 0%, #991b1b 100%)",
      highlights: [
        "Sonic Generations remasterizado + campanha inédita do Shadow",
        "Key Steam Global sem bloqueio regional",
        "Ótima opção para presente de Natal"
      ]
    },
    {
      id: "dying-light-essentials",
      title: "Dying Light: Essentials Edition",
      subtitle: "Jogo Base + Pacotes Extras • Sobrevivência Cooperativa",
      platform: "Steam",
      region: "Global (Sem VPN)",
      delivery: "Key Original Steam",
      oldPrice: 74.99,
      price: 21.90,
      badge: "PREÇO BAIXO 🎄",
      featured: false,
      image: "",
      gradient: "linear-gradient(135deg, #7c2d12 0%, #111827 100%)",
      highlights: [
        "Clássico de sobrevivência zumbi com modo co-op online",
        "Key Steam Global original e vitalícia",
        "Entrega rápida após confirmação do PIX"
      ]
    },
    {
      id: "shinobi-art-of-vengeance",
      title: "SHINOBI: Art of Vengeance",
      subtitle: "Ação 2D Clássica Renovada • Steam PC",
      platform: "Steam",
      region: "Global (Sem VPN)",
      delivery: "Key Original Steam",
      oldPrice: 109.90,
      price: 17.90,
      badge: "84% OFF 🥷",
      featured: false,
      image: "",
      gradient: "linear-gradient(135deg, #312e81 0%, #7f1d1d 100%)",
      highlights: [
        "84% mais barato que na loja oficial da Steam",
        "Key Steam Global sem precisar de VPN",
        "Ativação permanente na sua biblioteca"
      ]
    },
    {
      id: "human-fall-flat",
      title: "Human: Fall Flat",
      subtitle: "Multiplayer Hilário para Jogar com Amigos no Natal",
      platform: "Steam",
      region: "Global (Sem VPN)",
      delivery: "Key Original Steam",
      oldPrice: 37.99,
      price: 13.90,
      badge: "CO-OP NATAL 😂",
      featured: false,
      image: "",
      gradient: "linear-gradient(135deg, #0369a1 0%, #1e293b 100%)",
      highlights: [
        "Super leve e divertido para jogar em grupo online",
        "Key original Steam Global sem VPN",
        "Excelente presente baratinho de Natal"
      ]
    },
    {
      id: "crisol-theater-of-idols",
      title: "Crisol: Theater of Idols",
      subtitle: "Terror & Ação em Primeira Pessoa • Steam PC",
      platform: "Steam",
      region: "Global (Sem VPN)",
      delivery: "Key Original Steam",
      oldPrice: 54.99,
      price: 11.90,
      badge: "78% OFF 🎭",
      featured: false,
      image: "",
      gradient: "linear-gradient(135deg, #581c87 0%, #111827 100%)",
      highlights: [
        "Menor ticket da loja — ideal para testar e aproveitar",
        "Key original Steam Global sem VPN",
        "Entrega rápida no WhatsApp ou E-mail"
      ]
    },
    {
      id: "gta-vi-xbox",
      title: "Grand Theft Auto VI",
      subtitle: "Xbox Series X|S • Edição Padrão • Key Global",
      platform: "Xbox",
      region: "Global (Sem VPN)",
      delivery: "Key 25 Dígitos Xbox",
      oldPrice: 599.90,
      price: 529.90,
      badge: "LANÇAMENTO ⭐",
      featured: false,
      image: "",
      gradient: "linear-gradient(135deg, #db2777 0%, #4c1d95 100%)",
      highlights: [
        "Key oficial Xbox Live Global (25 dígitos)",
        "Compatível com Xbox Series X|S",
        "Ativação direta na sua conta Microsoft"
      ]
    },
    {
      id: "gta-vi-ultimate-xbox",
      title: "Grand Theft Auto VI: Ultimate Edition",
      subtitle: "Xbox Series X|S • Edição Completa • Key Global",
      platform: "Xbox",
      region: "Global (Sem VPN)",
      delivery: "Key 25 Dígitos Xbox",
      oldPrice: 749.90,
      price: 649.90,
      badge: "ULTIMATE 👑",
      featured: false,
      image: "",
      gradient: "linear-gradient(135deg, #b45309 0%, #701a75 100%)",
      highlights: [
        "Edição Ultimate completa com bônus exclusivos",
        "Código oficial de 25 dígitos Xbox Global",
        "Suporte dedicado KaikyProdutor na ativação"
      ]
    }
  ]
};
