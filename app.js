const products = [
  {
    id: 1,
    name: "Classic Cap",
    price: 499,
    category: "Accessories",
    rating: 3.9,
    image: "./assests/cap.jpeg",
    inStock: true,
    createdAt: 7
  },
  {
    id: 2,
    name: "Comfort Chair",
    price: 2499,
    category: "Furniture",
    rating: 4.4,
    image: "./assests/chair.jpeg",
    inStock: true,
    createdAt: 6
  },
  {
    id: 4,
    name: "Blue Denim Jeans",
    price: 1299,
    category: "Clothing",
    rating: 4.1,
    image: "./assests/jeans.jpeg",
    inStock: false,
    createdAt: 4
  },
  {
    id: 5,
    name: "Warm Lamp Light",
    price: 899,
    category: "Home",
    rating: 4,
    image: "./assests/lamplight.jpeg",
    inStock: true,
    createdAt: 5
  },
  {
    id: 6,
    name: "Running Shoes",
    price: 1599,
    category: "Clothing",
    rating: 3.8,
    image: "./assests/shoe.jpeg",
    inStock: true,
    createdAt: 3
  },
  {
    id: 7,
    name: "Stylish Sunglasses",
    price: 699,
    category: "Accessories",
    rating: 4.3,
    image: "./assests/sunglasses.jpeg",
    inStock: false,
    createdAt: 2
  },
  {
    id: 8,
    name: "Basic T-Shirt",
    price: 399,
    category: "Clothing",
    rating: 3.5,
    image: "./assests/t-shirt.jpeg",
    inStock: true,
    createdAt: 1
  }
];

let cart = [];

const productsGrid = document.getElementById("productsGrid");
const sortSelect = document.getElementById("sortSelect");
const minPriceInput = document.getElementById("minPrice");
const maxPriceInput = document.getElementById("maxPrice");
const ratingRadios = document.querySelectorAll('input[name="rating"]');
const categoryCheckboxes = document.querySelectorAll('input[name="category"]');
const inStockOnlyCheckbox = document.getElementById("inStockOnly");
const clearFiltersBtn = document.getElementById("clearFilters");
const searchInput = document.getElementById("searchInput");

const cartItemsEl = document.getElementById("cartItems");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");
const cartTotalHeaderEl = document.getElementById("cartTotalHeader");
const checkoutBtn = document.getElementById("checkoutBtn");
const toastEl = document.getElementById("toast");
const shippingEl = document.getElementById("shipping");

const paymentModal = document.getElementById("paymentModal");
const paymentTotalEl = document.getElementById("paymentTotal");
const payNowBtn = document.getElementById("payNowBtn");
const closePaymentBtn = document.getElementById("closePaymentBtn");
const paymentMethodRadios = document.querySelectorAll('input[name="paymentMethod"]');

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const addressInput = document.getElementById("address");
const pincodeInput = document.getElementById("pincode");
const cityInput = document.getElementById("city");
const stateInput = document.getElementById("state");

function getSelectedRating() {
  let value = 0;
  ratingRadios.forEach(r => { if (r.checked) value = Number(r.value); });
  return value;
}

function getSelectedCategories() {
  const selected = [];
  categoryCheckboxes.forEach(c => { if (c.checked) selected.push(c.value); });
  return selected;
}

function filterProducts(list) {
  const minPrice = Number(minPriceInput.value) || 0;
  const maxPrice = Number(maxPriceInput.value) || Infinity;
  const minRating = getSelectedRating();
  const selectedCategories = getSelectedCategories();
  const inStockOnly = inStockOnlyCheckbox.checked;
  const query = searchInput.value.trim().toLowerCase();

  return list.filter(p => {
    if (query && !p.name.toLowerCase().includes(query)) return false;
    if (p.price < minPrice || p.price > maxPrice) return false;
    if (p.rating < minRating) return false;
    if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) return false;
    if (inStockOnly && !p.inStock) return false;
    return true;
  });
}

function sortProducts(list) {
  const sorted = [...list];
  const v = sortSelect.value;
  if (v === "priceLowToHigh") sorted.sort((a, b) => a.price - b.price);
  else if (v === "priceHighToLow") sorted.sort((a, b) => b.price - a.price);
  else if (v === "ratingHighToLow") sorted.sort((a, b) => b.rating - a.rating);
  else if (v === "newest") sorted.sort((a, b) => b.createdAt - a.createdAt);
  return sorted;
}

function renderProducts() {
  const finalList = sortProducts(filterProducts(products));
  productsGrid.innerHTML = "";
  if (finalList.length === 0) {
    productsGrid.innerHTML = "<p style='font-size:13px;color:#6b7280;'>No products match your filters.</p>";
    return;
  }

  finalList.forEach(p => {
    const card = document.createElement("div");
    const stockClass = p.inStock ? "stock in" : "stock out";
    const stockText = p.inStock ? "In Stock" : "Out of Stock";
    card.className = "product-card";
    card.innerHTML = `
      <img src="${p.image}">
      <div class="product-meta">
        <div><div class="product-title">${p.name}</div><div class="product-category">${p.category}</div></div>
        <div class="rating">⭐ ${p.rating.toFixed(1)}</div>
      </div>
      <div class="price-row-card"><div class="price">₹${p.price}</div><div class="${stockClass}">${stockText}</div></div>
      <button class="add-btn" ${p.inStock ? "" : "disabled"} data-id="${p.id}">${p.inStock ? "Add to Cart" : "Unavailable"}</button>
    `;
    productsGrid.appendChild(card);
  });

  document.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", () => addToCart(Number(btn.getAttribute("data-id"))));
  });
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  const ex = cart.find(x => x.id === id);
  if (ex) ex.qty++;
  else cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
  updateCartUI();
  showToast(p.name + " added to cart");
}

function updateCartUI() {
  cartItemsEl.innerHTML = "";
  let subtotal = 0, count = 0;
  cart.forEach(i => {
    subtotal += i.price * i.qty;
    count += i.qty;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `<span>${i.name} × ${i.qty}</span><span>₹${i.price * i.qty}</span>`;
    cartItemsEl.appendChild(row);
  });

  cartSubtotalEl.textContent = subtotal;
  cartCountEl.textContent = count;
  const shipping = cart.length > 0 ? 99 : 0;
  shippingEl.textContent = shipping;
  const total = subtotal + shipping;
  cartTotalEl.textContent = total;
  cartTotalHeaderEl.textContent = total;
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2000);
}

function clearFilters() {
  categoryCheckboxes.forEach(c => c.checked = false);
  ratingRadios.forEach(r => { if (r.value === "0") r.checked = true; });
  inStockOnlyCheckbox.checked = false;
  minPriceInput.value = 0;
  maxPriceInput.value = 5000;
  sortSelect.value = "default";
  searchInput.value = "";
  renderProducts();
}

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) return showToast("Your cart is empty.");
  paymentTotalEl.textContent = cartTotalEl.textContent;
  paymentModal.classList.add("show");
});

closePaymentBtn.addEventListener("click", () => paymentModal.classList.remove("show"));
paymentModal.addEventListener("click", e => { if (e.target === paymentModal) paymentModal.classList.remove("show"); });

payNowBtn.addEventListener("click", () => {
  if (cart.length === 0) return;
  if (!fullNameInput.value.trim() || !emailInput.value.trim() || !phoneInput.value.trim() ||
      !addressInput.value.trim() || !pincodeInput.value.trim() || !cityInput.value.trim() || !stateInput.value.trim()) {
    showToast("Please fill all details.");
    return;
  }

  const method = [...paymentMethodRadios].find(r => r.checked).value;
  showToast("Order placed successfully via " + method);
  cart = [];
  updateCartUI();
  paymentModal.classList.remove("show");
  fullNameInput.value = emailInput.value = phoneInput.value = addressInput.value =
  pincodeInput.value = cityInput.value = stateInput.value = "";
});

sortSelect.addEventListener("change", renderProducts);
[minPriceInput, maxPriceInput].forEach(x => x.addEventListener("input", renderProducts));
ratingRadios.forEach(r => r.addEventListener("change", renderProducts));
categoryCheckboxes.forEach(c => c.addEventListener("change", renderProducts));
inStockOnlyCheckbox.addEventListener("change", renderProducts);
clearFiltersBtn.addEventListener("click", clearFilters);
searchInput.addEventListener("input", renderProducts);

renderProducts();
updateCartUI();
