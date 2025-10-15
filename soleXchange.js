// // script.js

let sneakers = [];
let cart = [];
let currentItem = null;

function loadData() {
  const sneakersData = localStorage.getItem("sneakers");
  if (sneakersData) {
    try { sneakers = JSON.parse(sneakersData); } catch { sneakers = []; }
  } else {
    sneakers = [
      { name: "Yeezy Boost 350", price: 22999, img: "https://images.unsplash.com/photo-1606813907291-d86efa9b94a6", sizes: ["UK 7", "UK 8", "UK 9"] },
      { name: "Air Jordan 1 Retro", price: 18499, img: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519", sizes: ["UK 7", "UK 8", "UK 9"] },
      { name: "Adidas Samba OG", price: 9999, img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff", sizes: ["UK 7", "UK 8", "UK 9"] },
      { name: "Nike Dunk Low", price: 13499, img: "https://images.unsplash.com/photo-1552346154-21d32810aba3", sizes: ["UK 7", "UK 8", "UK 9"] }
    ];
  }
  const cartData = localStorage.getItem("cart");
  if (cartData) {
    try { cart = JSON.parse(cartData); } catch { cart = []; }
  } else {
    cart = [];
  }
}

function saveData() {
  localStorage.setItem("sneakers", JSON.stringify(sneakers));
  localStorage.setItem("cart", JSON.stringify(cart));
}

function displaySneakers() {
  const container = document.getElementById("sneaker-list");
  container.innerHTML = "";
  sneakers.forEach((s, i) => {
    // Always show UK 7, UK 8, UK 9 as selectable options for all sneakers
    const defaultSizes = ["UK 7", "UK 8", "UK 9"];
    const sizes = Array.isArray(s.sizes) && s.sizes.length > 0 ? s.sizes : defaultSizes;
    const sizeOptions = sizes.map(size => `<option value="${size}">${size}</option>`).join('');
    container.innerHTML += `
      <div class="card" data-index="${i}">
        <img src="${s.img}" alt="${s.name}">
        <h3>${s.name}</h3>
        <p>₹${s.price.toLocaleString()}</p>
        <select id="size-select-${i}">
          <option value="">Select Size</option>
          ${sizeOptions}
        </select><br>
        <button class="add-to-cart-btn" data-index="${i}">Add to Cart</button>
        <button class="buy-now-btn" data-index="${i}">Buy Now</button>
      </div>
    `;
  });
}

function showToast(message) {
  let toast = document.createElement('div');
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '30px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%)';
  toast.style.background = '#ff7a00';
  toast.style.padding = '12px 28px';
  toast.style.borderRadius = '10px';
  toast.style.color = '#fff';
  toast.style.fontWeight = '600';
  toast.style.fontSize = '1rem';
  toast.style.zIndex = '1000';
  toast.style.opacity = '0';
  toast.style.transition = 'opacity 0.5s';
  document.body.appendChild(toast);
  setTimeout(() => toast.style.opacity = '1', 100);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 500);
  }, 1800);
}

function addToCart(index) {
  const sizeSelect = document.getElementById(`size-select-${index}`);
  const selectedSize = sizeSelect ? sizeSelect.value : "";
  if (!selectedSize) {
    showToast("Please select a size before adding to cart.");
    return;
  }
  cart.push({ ...sneakers[index], size: selectedSize });
  saveData();
  updateCart();
  console.log('Cart after add:', cart);
  // Always show cart, hide sneakers and hero
  const cartPage = document.querySelector('.cart-page');
  if (cartPage) cartPage.style.display = 'block';
  const sneakersSection = document.getElementById('sneakers');
  if (sneakersSection) sneakersSection.style.display = 'none';
  const hero = document.getElementById('home');
  if (hero) hero.style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  showToast(`${sneakers[index].name} (${selectedSize}) added to cart!`);
}

function openModal(index) {
  const sizeSelect = document.getElementById(`size-select-${index}`);
  const selectedSize = sizeSelect ? sizeSelect.value : "";
  if (!selectedSize) {
    showToast("Please select a size before buying.");
    return;
  }
  currentItem = { ...sneakers[index], size: selectedSize };
  document.getElementById("checkoutItem").textContent =
    `${currentItem.name} (${currentItem.size}) – ₹${currentItem.price.toLocaleString()}`;
  document.getElementById("checkoutModal").style.display = "block";
  // Focus confirm button for accessibility
  setTimeout(() => {
    const btn = document.getElementById("confirmPurchaseBtn");
    if (btn) btn.focus();
  }, 200);
}

function closeModal() {
  document.getElementById("checkoutModal").style.display = "none";
}

function confirmPurchase() {
  if (!currentItem || !currentItem.size) {
    showToast("Please select a size before confirming purchase.");
    return;
  }
  document.getElementById("checkoutModal").style.display = "none";
  document.getElementById("thankYouPage").classList.remove("hidden");
  setTimeout(() => {
    const btn = document.querySelector("#thankYouPage button");
    if (btn) btn.focus();
  }, 200);
}

function goHome() {
  document.getElementById("thankYouPage").classList.add("hidden");
  document.getElementById("home").scrollIntoView({ behavior: "smooth" });
  // Focus first nav link for accessibility
  setTimeout(() => {
    const nav = document.querySelector(".nav-list a");
    if (nav) nav.focus();
  }, 200);
}

function updateCart() {
  const cartItems = document.getElementById("cart-items");
  const total = document.getElementById("total");
  cartItems.innerHTML = "";
  let sum = 0;

  // Filter out any null/invalid items from cart
  if (!Array.isArray(cart)) cart = [];
  cart = cart.filter(item => item && typeof item === 'object' && item.name && item.price);
  saveData();

  if (cart.length === 0) {
    cartItems.innerHTML = `<div style=\"color:#888; padding:20px;\">Your cart is empty.</div>`;
    total.textContent = `Total: ₹0`;
  } else {
    cart.forEach((item, i) => {
      if (!item || !item.name || typeof item.price !== 'number') return;
      cartItems.innerHTML += `
        <div class="cart-item-custom">
          <div class="cart-img-wrap"><img src="${item.img}" alt="${item.name}" class="cart-mini-img"></div>
          <div class="cart-item-details">
            <span class="cart-item-name">${item.name}</span> <span class="cart-item-size">(${item.size})</span><br>
            <span class="cart-item-price">₹${item.price.toLocaleString()}</span>
          </div>
          <button onclick=\"removeItem(${i})\">Remove</button>
        </div>`;
      sum += item.price;
    });
    total.textContent = `Total: ₹${sum.toLocaleString()}`;
  }
  console.log('Cart in updateCart:', cart);
}

// Set size for cart item
function setCartItemSize(index, size) {
  cart[index].size = size;
  saveData();
  updateCart();
  showToast(`${cart[index].name} (${size}) size selected!`);
}

// Prevent checkout if any cart item has no size
function canCheckoutCart() {
  return cart.length > 0 && cart.every(item => !!item.size);
}

function removeItem(index) {
  cart.splice(index, 1);
  saveData();
  updateCart();
  console.log('Cart after remove:', cart);
}

function showCart() {
  // Hide sneakers and hero, show cart
  const sneakersSection = document.getElementById('sneakers');
  if (sneakersSection) sneakersSection.style.display = 'none';
  const hero = document.getElementById('home');
  if (hero) hero.style.display = 'none';
  const cartPage = document.querySelector('.cart-page');
  if (cartPage) cartPage.style.display = 'block';
  updateCart();
  setTimeout(updateCart, 100);
  console.log('Cart in showCart:', cart);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showHome() {
  // Show hero and sneakers, hide cart
  const hero = document.getElementById('home');
  if (hero) hero.style.display = 'block';
  const sneakersSection = document.getElementById('sneakers');
  if (sneakersSection) {
    sneakersSection.style.display = 'block';
    displaySneakers();
  }
  const cartPage = document.querySelector('.cart-page');
  if (cartPage) cartPage.style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showSneakers() {
  // Show sneakers section, hide cart, thank you, and hero
  const sneakersSection = document.getElementById('sneakers');
  if (sneakersSection) {
    sneakersSection.style.display = 'block';
    displaySneakers();
    setTimeout(displaySneakers, 100);
  }
  const cartPage = document.querySelector('.cart-page');
  if (cartPage) cartPage.style.display = 'none';
  const hero = document.getElementById('home');
  if (hero) hero.style.display = 'none';
  const thankYou = document.getElementById('thankYouPage');
  if (thankYou) thankYou.classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById("sellSneakerForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("sneakerName").value;
  const price = parseInt(document.getElementById("sneakerPrice").value);
  const img = document.getElementById("sneakerImage").value;
  const sizesRaw = document.getElementById("sneakerSizes").value;
  const sizes = sizesRaw.split(",").map(s => s.trim()).filter(Boolean);
  sneakers.push({ name, price, img, sizes });
  alert(`${name} added to marketplace!`);
  saveData();
  displaySneakers();
  var sneakersSection = document.querySelector('.sneakers');
  if (sneakersSection) sneakersSection.style.display = 'block';
  var cartPage = document.querySelector('.cart-page');
  if (cartPage) cartPage.style.display = 'none';
  e.target.reset();
});

window.onclick = e => {
  const modal = document.getElementById("checkoutModal");
  if (e.target === modal) closeModal();
};

// On page load, always reload cart and sneakers from storage and update UI
window.addEventListener('load', function() {
  loadData();
  displaySneakers();
  updateCart();
  // Event delegation for Add to Cart and Buy Now
  const sneakerList = document.getElementById('sneaker-list');
  if (sneakerList) {
    sneakerList.addEventListener('click', function(e) {
      const addBtn = e.target.closest('.add-to-cart-btn');
      const buyBtn = e.target.closest('.buy-now-btn');
      if (addBtn) {
        const idx = parseInt(addBtn.getAttribute('data-index'));
        addToCart(idx);
        updateCart();
      } else if (buyBtn) {
        const idx = parseInt(buyBtn.getAttribute('data-index'));
        openModal(idx);
      }
    });
  }
  // Debug: log cart and sneakers on load
  console.log('Cart on load:', cart);
  console.log('Sneakers on load:', sneakers);
});
