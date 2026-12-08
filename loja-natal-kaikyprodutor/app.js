// =========================================================================
// KAIKYPRODUTOR STORE — APP.JS (CATÁLOGO + CARRINHO + PIX EMVCO + WHATSAPP)
// =========================================================================

(function () {
  const cfg = window.STORE_CONFIG;
  let cart = JSON.parse(localStorage.getItem("kp_natal_cart") || "[]");
  let activeFilter = "all";
  let searchQuery = "";

  // ---------- HELPERS ----------
  const formatBRL = (val) =>
    val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const calcDiscount = (oldP, newP) => {
    if (!oldP || oldP <= newP) return 0;
    return Math.round(((oldP - newP) / oldP) * 100);
  };

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function saveCart() {
    localStorage.setItem("kp_natal_cart", JSON.stringify(cart));
    renderCart();
  }

  // ---------- GERADOR REAL DE PIX BR CODE (EMVCo + CRC16-CCITT) ----------
  function emvField(id, value) {
    const str = String(value);
    const len = str.length.toString().padStart(2, "0");
    return `${id}${len}${str}`;
  }

  function crc16CCITT(payload) {
    let crc = 0xffff;
    for (let i = 0; i < payload.length; i++) {
      crc ^= payload.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
        crc &= 0xffff;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
  }

  function sanitizeAscii(text, maxLen) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9 ]/g, "")
      .trim()
      .toUpperCase()
      .slice(0, maxLen);
  }

  function generatePixPayload({ pixKey, merchantName, merchantCity, amount, txid }) {
    const gui = emvField("00", "br.gov.bcb.pix");
    const key = emvField("01", pixKey.trim());
    const merchantAccount = emvField("26", gui + key);

    const payload =
      emvField("00", "01") +
      merchantAccount +
      emvField("52", "0000") +
      emvField("53", "986") +
      (amount > 0 ? emvField("54", Number(amount).toFixed(2)) : "") +
      emvField("58", "BR") +
      emvField("59", sanitizeAscii(merchantName || "KAIKYPRODUTOR", 25)) +
      emvField("60", sanitizeAscii(merchantCity || "SAO PAULO", 15)) +
      emvField("62", emvField("05", sanitizeAscii(txid || "NATALKP", 25).replace(/\s+/g, ""))) +
      "6304";

    return payload + crc16CCITT(payload);
  }

  // ---------- RENDERIZAÇÃO DO CATÁLOGO ----------
  function renderProducts() {
    const grid = document.getElementById("products-grid");
    const filtered = cfg.products.filter((p) => {
      const matchFilter =
        activeFilter === "all" ||
        (activeFilter === "featured" && p.featured) ||
        p.platform.toLowerCase() === activeFilter;

      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.platform.toLowerCase().includes(q);

      return matchFilter && matchSearch;
    });

    if (!filtered.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted)">
        Nenhum jogo encontrado para sua busca. Tente outro nome ou limpe os filtros.
      </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const disc = calcDiscount(p.oldPrice, p.price);
        const platformClass = p.platform.toLowerCase() === "xbox" ? "xbox" : "steam";
        const mediaHtml = p.image
          ? `<img src="${p.image}" alt="${p.title}" loading="lazy" />`
          : `<div class="card-fallback-cover" style="background:${p.gradient}">
               <div class="fallback-title">${p.title}</div>
               <div class="fallback-sub">${p.delivery} • ${p.region}</div>
             </div>`;

        return `
          <article class="product-card">
            <div class="card-media">
              <span class="card-badge">${p.badge}</span>
              <span class="platform-tag ${platformClass}">${p.platform}</span>
              ${mediaHtml}
            </div>
            <div class="card-body">
              <h3 class="card-title">${p.title}</h3>
              <p class="card-sub">${p.subtitle}</p>
              <div class="card-tags">
                <span class="mini-tag">🔑 ${p.delivery}</span>
                <span class="mini-tag">🌎 ${p.region}</span>
              </div>
              <div class="card-price-row">
                <div>
                  ${p.oldPrice ? `<span class="price-old">De ${formatBRL(p.oldPrice)}</span>` : ""}
                  <span class="price-now">${formatBRL(p.price)}</span>
                </div>
                ${disc > 0 ? `<span class="discount-chip">-${disc}%</span>` : ""}
              </div>
              <div class="card-actions">
                <button class="btn btn-primary" data-buy="${p.id}">⚡ Comprar PIX</button>
                <button class="btn btn-ghost" data-add="${p.id}" title="Adicionar ao carrinho">🛒</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // ---------- CARRINHO ----------
  function addToCart(productId, openCheckoutNow = false) {
    const prod = cfg.products.find((p) => p.id === productId);
    if (!prod) return;

    const existing = cart.find((i) => i.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: prod.id, title: prod.title, platform: prod.platform, price: prod.price, qty: 1 });
    }
    saveCart();

    if (openCheckoutNow) {
      openCheckoutModal();
    } else {
      showToast(`"${prod.title}" adicionado ao carrinho!`);
    }
  }

  function updateQty(productId, delta) {
    const item = cart.find((i) => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((i) => i.id !== productId);
    }
    saveCart();
  }

  function getCartTotal() {
    return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  }

  function renderCart() {
    const totalCount = cart.reduce((sum, i) => sum + i.qty, 0);
    document.getElementById("cart-count").textContent = totalCount;

    const container = document.getElementById("cart-items");
    const totalEl = document.getElementById("cart-total");
    const checkoutBtn = document.getElementById("btn-go-checkout");

    totalEl.textContent = formatBRL(getCartTotal());
    checkoutBtn.disabled = cart.length === 0;
    checkoutBtn.style.opacity = cart.length === 0 ? "0.5" : "1";

    if (!cart.length) {
      container.innerHTML = `<div class="cart-empty">
        <p style="font-size:2rem;margin-bottom:8px">🎄</p>
        <p>Seu carrinho está vazio.<br/>Escolha um jogo da promoção de Natal!</p>
      </div>`;
      return;
    }

    container.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <div>
            <h4>${item.title}</h4>
            <small>${item.platform} • ${formatBRL(item.price)} cada</small>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" data-qty-minus="${item.id}">−</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-qty-plus="${item.id}">+</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  // ---------- DRAWER & MODAL ----------
  function openDrawer() {
    document.getElementById("overlay").classList.add("open");
    document.getElementById("cart-drawer").classList.add("open");
  }

  function closeAllModals() {
    document.getElementById("overlay").classList.remove("open");
    document.getElementById("cart-drawer").classList.remove("open");
    document.getElementById("checkout-modal").classList.remove("open");
  }

  function openCheckoutModal() {
    if (!cart.length) {
      showToast("Adicione pelo menos 1 jogo primeiro!");
      return;
    }
    document.getElementById("cart-drawer").classList.remove("open");
    document.getElementById("overlay").classList.add("open");
    document.getElementById("checkout-modal").classList.add("open");
    document.getElementById("checkout-step-form").style.display = "block";
    document.getElementById("checkout-step-pix").style.display = "none";

    const listHtml = cart
      .map((i) => `<div style="display:flex;justify-content:space-between;margin-bottom:4px">
        <span>${i.qty}x ${i.title} (${i.platform})</span>
        <strong>${formatBRL(i.price * i.qty)}</strong>
      </div>`)
      .join("");

    document.getElementById("checkout-summary").innerHTML =
      listHtml +
      `<hr style="border:none;border-top:1px solid var(--border);margin:10px 0" />
       <div style="display:flex;justify-content:space-between;font-size:1.05rem">
         <span>Total no PIX:</span>
         <strong style="color:var(--gold)">${formatBRL(getCartTotal())}</strong>
       </div>`;
  }

  function handleGeneratePix(e) {
    e.preventDefault();
    const buyerName = document.getElementById("buyer-name").value.trim();
    const buyerEmail = document.getElementById("buyer-email").value.trim();
    if (!buyerName || !buyerEmail) return;

    const total = getCartTotal();
    const orderId = "PKNATAL" + Math.floor(1000 + Math.random() * 9000);
    const pixCode = generatePixPayload({
      pixKey: cfg.pixKey,
      merchantName: cfg.pixMerchantName,
      merchantCity: cfg.pixMerchantCity,
      amount: total,
      txid: orderId
    });

    const itemsText = cart
      .map((i) => `- ${i.qty}x ${i.title} (${i.platform}) - ${formatBRL(i.price * i.qty)}`)
      .join("\n");

    const confirmMsg =
      `Olá PrimeKey Digital! Acabei de fazer o PIX da Promoção de Natal 🎄\n\n` +
      `📦 Pedido: #${orderId}\n` +
      `👤 Nome: ${buyerName}\n` +
      `📧 E-mail p/ receber o produto: ${buyerEmail}\n` +
      `🎮 Itens:\n${itemsText}\n\n` +
      `💰 Valor total: ${formatBRL(total)}\n` +
      `Segue o comprovante do PIX abaixo!`;

    document.getElementById("pix-order-id").textContent = `PEDIDO #${orderId} • ${formatBRL(total)}`;
    document.getElementById("pix-code-text").value = pixCode;
    document.getElementById("pix-qr-img").src =
      `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=${encodeURIComponent(pixCode)}`;

    const waBtn = document.getElementById("btn-confirm-whatsapp");
    waBtn.href = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(confirmMsg)}`;

    const mailBtn = document.getElementById("btn-confirm-email");
    mailBtn.href = `mailto:${cfg.supportEmail}?subject=${encodeURIComponent(
      `[PEDIDO #${orderId}] Comprovante PIX - PrimeKey Digital`
    )}&body=${encodeURIComponent(confirmMsg)}`;

    document.getElementById("checkout-step-form").style.display = "none";
    document.getElementById("checkout-step-pix").style.display = "block";
  }

  // ---------- COUNTDOWN DE NATAL ----------
  function startCountdown() {
    const target = new Date(cfg.promoEndDate).getTime();
    const el = document.getElementById("natal-countdown");

    function tick() {
      const diff = target - Date.now();
      if (diff <= 0) {
        el.textContent = "🎅 Últimas horas da oferta!";
        return;
      }
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      el.textContent = `⏳ Termina em ${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
    }
    tick();
    setInterval(tick, 1000);
  }

  // ---------- NEVE ANIMADA SUTIL ----------
  function startSnow() {
    const canvas = document.getElementById("snow-canvas");
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const flakes = Array.from({ length: 55 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.2 + 0.8,
      s: Math.random() * 0.7 + 0.35,
      dx: (Math.random() - 0.5) * 0.4
    }));

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.beginPath();
      for (const f of flakes) {
        ctx.moveTo(f.x, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        f.y += f.s;
        f.x += f.dx;
        if (f.y > h) {
          f.y = -5;
          f.x = Math.random() * w;
        }
      }
      ctx.fill();
      requestAnimationFrame(draw);
    }
    draw();
  }

  // ---------- EVENTOS ----------
  document.addEventListener("click", (e) => {
    const buyBtn = e.target.closest("[data-buy]");
    if (buyBtn) return addToCart(buyBtn.dataset.buy, true);

    const addBtn = e.target.closest("[data-add]");
    if (addBtn) return addToCart(addBtn.dataset.add, false);

    const minusBtn = e.target.closest("[data-qty-minus]");
    if (minusBtn) return updateQty(minusBtn.dataset.qtyMinus, -1);

    const plusBtn = e.target.closest("[data-qty-plus]");
    if (plusBtn) return updateQty(plusBtn.dataset.qtyPlus, 1);

    const filterBtn = e.target.closest("[data-filter]");
    if (filterBtn) {
      document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
      filterBtn.classList.add("active");
      activeFilter = filterBtn.dataset.filter;
      renderProducts();
    }
  });

  document.getElementById("search-input").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });

  document.getElementById("btn-open-cart").addEventListener("click", openDrawer);
  document.getElementById("btn-close-cart").addEventListener("click", closeAllModals);
  document.getElementById("btn-close-modal").addEventListener("click", closeAllModals);
  document.getElementById("overlay").addEventListener("click", closeAllModals);
  document.getElementById("btn-go-checkout").addEventListener("click", openCheckoutModal);
  document.getElementById("checkout-form").addEventListener("submit", handleGeneratePix);

  document.getElementById("btn-copy-pix").addEventListener("click", async () => {
    const code = document.getElementById("pix-code-text").value;
    try {
      await navigator.clipboard.writeText(code);
      showToast("✅ Código PIX copiado!");
    } catch {
      document.getElementById("pix-code-text").select();
      document.execCommand("copy");
      showToast("✅ Código PIX copiado!");
    }
  });

  document.getElementById("btn-hero-buy").addEventListener("click", () => {
    addToCart("batman-arkham-collection", true);
  });

  // Links dinâmicos de WhatsApp e E-mail
  const defaultWaText = encodeURIComponent("Olá PrimeKey Digital! Quero saber sobre keys, assinaturas e ofertas de Natal 🎄");
  const waHref = `https://wa.me/${cfg.whatsappNumber}?text=${defaultWaText}`;
  document.getElementById("wa-float-link").href = waHref;
  document.getElementById("hero-wa-link").href = waHref;
  document.getElementById("footer-email").textContent = cfg.supportEmail;
  document.getElementById("footer-email").href = `mailto:${cfg.supportEmail}`;

  // Inicialização
  renderProducts();
  renderCart();
  startCountdown();
  startSnow();
})();
