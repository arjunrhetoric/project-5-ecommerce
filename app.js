const products = [
  { id: 1, name: "Studio Notebook", category: "PAPER GOODS", price: 240, symbol: "▤", color: "#e7dfcf", description: "A little space for big ideas." },
  { id: 2, name: "Arc Desk Lamp", category: "DESK OBJECTS", price: 1250, symbol: "◒", color: "#e4e7dc", description: "A softer kind of focus." },
  { id: 3, name: "Daily Ceramic Mug", category: "HOME", price: 390, symbol: "☕", color: "#eadfd8", description: "Made for the slow moments." },
  { id: 4, name: "Canvas Tote", category: "CARRY", price: 520, symbol: "▱", color: "#e3e8e8", description: "Room for the everyday." },
  { id: 5, name: "Minimal Pen Set", category: "PAPER GOODS", price: 180, symbol: "✎", color: "#e8e4d7", description: "Good thoughts deserve good tools." },
  { id: 6, name: "Desk Plant Pot", category: "HOME", price: 460, symbol: "♧", color: "#dfe8df", description: "A little green on your desk." },
  { id: 7, name: "Linen Organizer", category: "DESK OBJECTS", price: 680, symbol: "▱", color: "#e8e1d8", description: "A place for the little things." },
  { id: 8, name: "Pocket Calendar", category: "PAPER GOODS", price: 150, symbol: "▦", color: "#e3e5ec", description: "Make plans. Leave room for life." }
];
const CART_KEY = "form_field_cart_v1";
const money = value => value.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
let cart = loadCart();
const grid = document.querySelector("#product-grid");
const panel = document.querySelector("#cart-panel");
const overlay = document.querySelector("#overlay");
const dialog = document.querySelector("#checkout-dialog");
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch { return {}; }
}
function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
function renderProducts() {
  products.forEach(product => {
    const card = document.createElement("article"); card.className = "product-card";
    const art = document.createElement("div"); art.className = "product-art"; art.style.background = product.color;
    const category = document.createElement("small"); category.textContent = product.category;
    const symbol = document.createElement("span"); symbol.textContent = product.symbol; art.append(category, symbol);
    const info = document.createElement("div"); info.className = "product-info";
    const details = document.createElement("div"); const name = document.createElement("h3"); name.textContent = product.name;
    const desc = document.createElement("p"); desc.textContent = product.description; details.append(name, desc);
    const price = document.createElement("span"); price.className = "product-price"; price.textContent = money(product.price); info.append(details, price);
    const add = document.createElement("button"); add.className = "add-btn"; add.textContent = "＋ Add to bag"; add.type = "button"; add.addEventListener("click", () => changeQuantity(product.id, 1));
    card.append(art, info, add); grid.append(card);
  });
}
function getItems() { return Object.entries(cart).map(([id, quantity]) => ({ product: products.find(p => p.id === Number(id)), quantity: Number(quantity) })).filter(item => item.product && item.quantity > 0); }
function totals() {
  const subtotal = getItems().reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}
function changeQuantity(id, delta) {
  cart[id] = (Number(cart[id]) || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart(); renderCart();
}
function renderCart() {
  const items = getItems(); const count = items.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector("#cart-count").textContent = count;
  document.querySelector("#panel-count").textContent = `(${count})`;
  const container = document.querySelector("#cart-items"); container.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("p"); empty.className = "empty-cart"; empty.textContent = "Your bag is waiting for something lovely."; container.append(empty);
  }
  items.forEach(({ product, quantity }) => {
    const row = document.createElement("div"); row.className = "cart-row";
    const thumb = document.createElement("div"); thumb.className = "cart-thumb"; thumb.style.background = product.color; thumb.textContent = product.symbol;
    const info = document.createElement("div"); const name = document.createElement("h3"); name.textContent = product.name;
    const price = document.createElement("p"); price.textContent = money(product.price);
    const controls = document.createElement("div"); controls.className = "quantity";
    const minus = document.createElement("button"); minus.textContent = "−"; minus.setAttribute("aria-label", `Decrease ${product.name} quantity`);
    const qty = document.createElement("span"); qty.textContent = quantity;
    const plus = document.createElement("button"); plus.textContent = "+"; plus.setAttribute("aria-label", `Increase ${product.name} quantity`);
    minus.addEventListener("click", () => changeQuantity(product.id, -1)); plus.addEventListener("click", () => changeQuantity(product.id, 1));
    controls.append(minus, qty, plus);
    const remove = document.createElement("button"); remove.className = "remove"; remove.textContent = "Remove"; remove.addEventListener("click", () => { delete cart[product.id]; saveCart(); renderCart(); });
    info.append(name, price, controls, remove); row.append(thumb, info); container.append(row);
  });
  const t = totals(); document.querySelector("#subtotal").textContent = money(t.subtotal);
  document.querySelector("#grand-total").textContent = money(t.total);
  document.querySelector("#delivery-note").textContent = t.subtotal === 0 ? "Delivery calculated at checkout" : t.delivery ? "Delivery ₹40 on orders below ₹500" : "Free delivery on this order";
  document.querySelector("#checkout").disabled = items.length === 0;
}
function openCart() { panel.classList.add("open"); overlay.classList.add("open"); panel.setAttribute("aria-hidden", "false"); document.querySelector("#close-cart").focus(); }
function closeCart() { panel.classList.remove("open"); overlay.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); }
document.querySelector("#cart-toggle").addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });
document.querySelector("#checkout").addEventListener("click", () => {
  const summary = document.querySelector("#order-summary"); summary.replaceChildren();
  getItems().forEach(({ product, quantity }) => {
    const row = document.createElement("div"); row.className = "summary-row";
    const name = document.createElement("span"); name.textContent = `${product.name} × ${quantity}`;
    const price = document.createElement("b"); price.textContent = money(product.price * quantity);
    row.append(name, price); summary.append(row);
  });
  const t = totals(); if (t.delivery) {
    const row = document.createElement("div"); row.className = "summary-row";
    const label = document.createElement("span"); label.textContent = "Delivery";
    const price = document.createElement("b"); price.textContent = money(t.delivery); row.append(label, price); summary.append(row);
  }
  document.querySelector("#dialog-total").textContent = money(t.total);
  closeCart(); dialog.showModal();
});
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#done-button").addEventListener("click", () => dialog.close());
renderProducts(); renderCart();