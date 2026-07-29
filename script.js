// ===== Menu data =====
const MENU = {
  ramen: [
    { id: "r1", name: "Shoyu Classic", price: 12.5, desc: "Soy-based broth, chashu pork, soft egg, scallion." },
    { id: "r2", name: "Miso Black Garlic", price: 13.5, desc: "Roasted garlic oil, ground pork, bean sprouts, corn." },
    { id: "r3", name: "Spicy Tantanmen", price: 14.0, desc: "Sesame chili broth, minced pork, bok choy." },
    { id: "r4", name: "Veg Shiitake Broth", price: 12.0, desc: "Slow-roasted shiitake, tofu, seasonal greens." },
  ],
  sides: [
    { id: "s1", name: "Gyoza (5pc)", price: 6.5, desc: "Pan-seared pork dumplings, chili oil." },
    { id: "s2", name: "Karaage Chicken", price: 7.0, desc: "Crisp fried chicken thigh, kewpie mayo." },
    { id: "s3", name: "Seaweed Salad", price: 4.5, desc: "Sesame-dressed wakame." },
  ],
  drinks: [
    { id: "d1", name: "Iced Barley Tea", price: 3.0, desc: "Roasted and unsweetened." },
    { id: "d2", name: "Yuzu Soda", price: 4.0, desc: "Sparkling, citrus-forward." },
    { id: "d3", name: "Ramune", price: 3.5, desc: "Classic marble-bottle soda." },
  ],
};

// ===== State =====
let cart = {}; // { id: qty }
let orderCounter = 104;

// ===== Render menu =====
function renderMenu() {
  Object.entries(MENU).forEach(([category, items]) => {
    const grid = document.getElementById(`menu-${category}`);
    grid.innerHTML = items.map(item => `
      <div class="menu-item">
        <div class="item-top">
          <span class="item-name">${item.name}</span>
          <span class="item-price">$${item.price.toFixed(2)}</span>
        </div>
        <p class="item-desc">${item.desc}</p>
        <button class="item-add" data-id="${item.id}">Add to order</button>
      </div>
    `).join("");
  });
}

function findItem(id) {
  for (const category of Object.values(MENU)) {
    const found = category.find(i => i.id === id);
    if (found) return found;
  }
  return null;
}

// ===== Cart logic =====
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  openCart();
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function cartCount() {
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

function cartTotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = findItem(id);
    return sum + (item ? item.price * qty : 0);
  }, 0);
}

function renderCart() {
  const itemsEl = document.getElementById("cartItems");
  const emptyEl = document.getElementById("cartEmpty");
  const totalEl = document.getElementById("cartTotal");
  const countEl = document.getElementById("cartCount");
  const checkoutBtn = document.getElementById("checkoutBtn");

  const entries = Object.entries(cart);
  countEl.textContent = cartCount();

  if (entries.length === 0) {
    itemsEl.innerHTML = "";
    itemsEl.appendChild(emptyEl);
    checkoutBtn.disabled = true;
  } else {
    itemsEl.innerHTML = entries.map(([id, qty]) => {
      const item = findItem(id);
      return `
        <div class="cart-line">
          <div>
            <div class="cart-line-name">${item.name}</div>
            <div class="cart-line-price">$${item.price.toFixed(2)}</div>
          </div>
          <div class="cart-line-controls">
            <button class="qty-btn" data-id="${id}" data-delta="-1">−</button>
            <span class="qty-val">${qty}</span>
            <button class="qty-btn" data-id="${id}" data-delta="1">+</button>
          </div>
        </div>
      `;
    }).join("");
    checkoutBtn.disabled = false;
  }
  totalEl.textContent = `$${cartTotal().toFixed(2)}`;
}

// ===== Drawer open/close =====
function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartOverlay").classList.add("open");
}
function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("open");
}

// ===== Order ticket =====
function placeOrder() {
  if (cartCount() === 0) return;
  orderCounter++;
  document.getElementById("ticketNumber").textContent = `#${orderCounter}`;
  document.getElementById("ticketItems").innerHTML = Object.entries(cart).map(([id, qty]) => {
    const item = findItem(id);
    return `<div class="ticket-item-row"><span>${qty}× ${item.name}</span><span>$${(item.price * qty).toFixed(2)}</span></div>`;
  }).join("");
  document.getElementById("ticketTotal").textContent = `$${cartTotal().toFixed(2)}`;
  document.getElementById("ticketOverlay").classList.add("open");
  closeCart();
}

function closeTicket() {
  document.getElementById("ticketOverlay").classList.remove("open");
  cart = {};
  renderCart();
}

// ===== Event wiring =====
document.addEventListener("DOMContentLoaded", () => {
  renderMenu();
  renderCart();

  document.getElementById("cartToggle").addEventListener("click", openCart);
  document.getElementById("cartClose").addEventListener("click", closeCart);
  document.getElementById("cartOverlay").addEventListener("click", closeCart);
  document.getElementById("checkoutBtn").addEventListener("click", placeOrder);
  document.getElementById("ticketClose").addEventListener("click", closeTicket);

  document.querySelectorAll(".menu-grid").forEach(grid => {
    grid.addEventListener("click", (e) => {
      if (e.target.classList.contains("item-add")) {
        addToCart(e.target.dataset.id);
      }
    });
  });

  document.getElementById("cartItems").addEventListener("click", (e) => {
    if (e.target.classList.contains("qty-btn")) {
      changeQty(e.target.dataset.id, parseInt(e.target.dataset.delta, 10));
    }
  });
});
