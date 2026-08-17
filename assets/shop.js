/* P.Rangsan Stainless Steel — shop catalog, cart & checkout (shop.html only) */
document.addEventListener('DOMContentLoaded', () => {
  const PRODUCTS = [
    { id: 1, name: 'Hammered Cutlery Set', nameT: 'ชุดช้อนส้อมแฮมเมอร์', price: 1290, img: 'assets/img/img-02.jpg', cat: 'Tableware' },
    { id: 2, name: 'Decorative Spoon Rack', nameT: 'ราวช้อนตกแต่ง', price: 890, img: 'assets/img/img-04.jpg', cat: 'Decoration' },
    { id: 3, name: 'Metallic Bowl Collection', nameT: 'ชุดชามเมทัลลิก', price: 1590, img: 'assets/img/img-06.jpg', cat: 'Decoration' },
    { id: 4, name: 'Three-Bowl Serving Set', nameT: 'ชุดชามเสิร์ฟ 3 ใบ', price: 890, img: 'assets/img/img-03.jpg', cat: 'Tableware' },
    { id: 5, name: 'Hammered Goblet', nameT: 'ถ้วยไวน์แฮมเมอร์', price: 650, img: 'assets/img/img-07.jpg', cat: 'Wine Cooler' },
    { id: 6, name: 'Premium Ice Bucket', nameT: 'ถังน้ำแข็งพรีเมียม', price: 1290, img: 'assets/img/img-05.jpg', cat: 'Wine Cooler' },
    { id: 7, name: 'Catering Display Set', nameT: 'ชุดอุปกรณ์จัดเลี้ยง', price: 2490, img: 'assets/img/img-01.jpg', cat: 'Catering' },
  ];

  const CART_KEY = 'prangsan_cart';
  let cart = [];
  let activeFilter = 'all';

  try {
    const saved = JSON.parse(sessionStorage.getItem(CART_KEY) || '[]');
    if (Array.isArray(saved)) cart = saved;
  } catch (e) { /* ignore */ }

  function persist() {
    try { sessionStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* ignore */ }
  }

  function renderCatalog() {
    const grid = document.getElementById('catalogGrid');
    if (!grid) return;
    const filtered = activeFilter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.cat === activeFilter);
    grid.innerHTML = filtered
      .map(
        (p) => `
      <div class="catalog-card">
        <div class="catalog-img-wrap">
          <img src="${p.img}" alt="${p.name}" loading="lazy" />
          <span class="catalog-cat-badge">${p.cat}</span>
        </div>
        <div class="catalog-body">
          <div class="catalog-name">${p.name}</div>
          <div class="catalog-name-th">${p.nameT}</div>
          <div class="catalog-footer">
            <div class="catalog-price">฿${p.price.toLocaleString()} <span>THB</span></div>
            <button class="add-to-cart-btn" data-id="${p.id}">Add to Cart</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    grid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id, 10);
        addToCart(id);
        btn.textContent = 'Added ✓';
        btn.classList.add('added');
        setTimeout(() => {
          btn.textContent = 'Add to Cart';
          btn.classList.remove('added');
        }, 1500);
      });
    });
  }

  function addToCart(id) {
    const product = PRODUCTS.find((p) => p.id === id);
    const existing = cart.find((i) => i.id === id);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    persist();
    updateCartUI();
    openCart();
  }

  function removeFromCart(id) {
    cart = cart.filter((i) => i.id !== id);
    persist();
    updateCartUI();
  }

  function changeQty(id, delta) {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
    persist();
    updateCartUI();
  }

  function getTotal() {
    return cart.reduce((s, i) => s + i.price * i.qty, 0);
  }
  function getCount() {
    return cart.reduce((s, i) => s + i.qty, 0);
  }

  function updateCartUI() {
    const count = getCount();
    const total = getTotal();
    const cartFloat = document.getElementById('cartFloat');
    const cartCount = document.getElementById('cartCount');
    const cartFooter = document.getElementById('cartFooter');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    if (!cartFloat) return;

    cartFloat.style.display = 'flex';
    cartCount.style.display = count > 0 ? 'flex' : 'none';
    cartCount.textContent = count;
    cartFooter.style.display = count > 0 ? 'block' : 'none';
    cartTotal.innerHTML = `฿${total.toLocaleString()} <small>THB</small>`;

    if (cart.length === 0) {
      cartItems.innerHTML = '<div class="cart-empty">Your cart is empty<br />ตะกร้าว่างอยู่</div>';
    } else {
      cartItems.innerHTML = cart
        .map(
          (item) => `
        <div class="cart-item">
          <img class="cart-item-img" src="${item.img}" alt="${item.name}" />
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-name-th">${item.nameT}</div>
            <div class="cart-item-controls">
              <button class="qty-btn" data-id="${item.id}" data-delta="-1">−</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
              <span class="cart-item-price">฿${(item.price * item.qty).toLocaleString()}</span>
            </div>
          </div>
          <button class="cart-remove" data-id="${item.id}">✕</button>
        </div>
      `
        )
        .join('');

      cartItems.querySelectorAll('.qty-btn').forEach((btn) => {
        btn.addEventListener('click', () => changeQty(parseInt(btn.dataset.id, 10), parseInt(btn.dataset.delta, 10)));
      });
      cartItems.querySelectorAll('.cart-remove').forEach((btn) => {
        btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id, 10)));
      });
    }
  }

  function openCart() {
    document.getElementById('cartOverlay').classList.add('open');
    document.getElementById('cartDrawer').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    document.getElementById('cartOverlay').classList.remove('open');
    document.getElementById('cartDrawer').classList.remove('open');
    document.body.style.overflow = '';
  }

  function openCheckout() {
    if (cart.length === 0) return;
    closeCart();
    const summary = document.getElementById('orderSummary');
    const total = getTotal();
    summary.innerHTML =
      cart
        .map(
          (i) => `
      <div class="order-line">
        <span>${i.name} × ${i.qty}</span>
        <span>฿${(i.price * i.qty).toLocaleString()}</span>
      </div>
    `
        )
        .join('') +
      `
      <div class="order-total-line">
        <span>Total</span>
        <span>฿${total.toLocaleString()}</span>
      </div>
    `;
    document.getElementById('checkoutBody').style.display = 'flex';
    document.getElementById('checkoutOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCheckout() {
    document.getElementById('checkoutOverlay').classList.remove('open');
    document.body.style.overflow = '';
  }

  function submitOrder() {
    const name = document.getElementById('co-name').value.trim();
    const phone = document.getElementById('co-phone').value.trim();
    const email = document.getElementById('co-email').value.trim();
    const addr = document.getElementById('co-addr').value.trim();
    if (!name || !phone || !addr) {
      alert('กรุณากรอกชื่อ เบอร์โทร และที่อยู่จัดส่ง');
      return;
    }
    const payMethod = document.querySelector('.pay-opt.selected')?.dataset.pay || 'transfer';
    const total = getTotal();

    document.getElementById('checkoutBody').innerHTML = `
      <div class="success-state">
        <div class="success-icon">✦</div>
        <h3>Order Received!</h3>
        <p>ขอบคุณที่สั่งซื้อ คุณ${name}<br />ทีมงานจะติดต่อกลับทาง ${phone || email}<br />เพื่อยืนยันการชำระเงิน${payMethod === 'promptpay' ? ' PromptPay' : ' โอนเงิน'}<br /><br />
        <strong style="color:#8AAACE">ยอดรวม ฿${total.toLocaleString()} THB</strong></p>
        <br />
        <button class="submit-order-btn" id="closeSuccessBtn" style="max-width:240px;margin:0 auto">Close · ปิด</button>
      </div>
    `;
    document.getElementById('closeSuccessBtn').addEventListener('click', () => {
      document.getElementById('checkoutOverlay').classList.remove('open');
      document.body.style.overflow = '';
    });
    cart = [];
    persist();
    updateCartUI();
  }

  // Wire up events
  const filterTabs = document.getElementById('filterTabs');
  if (filterTabs) {
    filterTabs.addEventListener('click', (e) => {
      const tab = e.target.closest('.filter-tab');
      if (!tab) return;
      document.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      activeFilter = tab.dataset.filter;
      renderCatalog();
    });
  }

  const cartFloat = document.getElementById('cartFloat');
  if (cartFloat) {
    cartFloat.addEventListener('click', openCart);
    document.getElementById('cartClose').addEventListener('click', closeCart);
    document.getElementById('cartOverlay').addEventListener('click', closeCart);
    document.getElementById('openCheckout').addEventListener('click', openCheckout);
    document.getElementById('checkoutClose').addEventListener('click', closeCheckout);
    document.getElementById('checkoutOverlay').addEventListener('click', (e) => {
      if (e.target === document.getElementById('checkoutOverlay')) closeCheckout();
    });
    document.querySelectorAll('.pay-opt').forEach((opt) => {
      opt.addEventListener('click', () => {
        document.querySelectorAll('.pay-opt').forEach((o) => o.classList.remove('selected'));
        opt.classList.add('selected');
      });
    });
    document.getElementById('submitOrder').addEventListener('click', submitOrder);
  }

  renderCatalog();
  updateCartUI();
});
