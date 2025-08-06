let Products = [];
let Products2 = [];
let products3 = [];
let products4 = [];

fetch('js/products.json')
  .then(response => {
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    return response.json();
  })
  .then(products => {
    Products = products[0];
    Products2 = products[1];
    products3 = products[2];
    products4 = products[3];
    displayProducts();
  })
  .catch(error => {
    console.error("Fetch error:", error);
  });

// Cart and Wishlist data
const cart = [];
const wish = [];
let total = document.getElementById("viewTotal");
let sum = 0;

// Display Products Function
function displayProducts() {
  renderProductContainer('ourList', Products);
  renderProductContainer('ourFeaturedProducts', Products2, 'swiper-slide');
  renderProductContainer('mostPopular', products3, 'swiper-slide');
  renderProductContainer('justArrived', products4, 'swiper-slide');
}

function renderProductContainer(containerId, products, additionalClass = '') {
  const productContainer = document.getElementById(containerId);
  productContainer.innerHTML = ''; // clear previous content

  products.forEach(product => {
    const isOutOfStock = product.stock <= 0;
    const productCard = document.createElement('div');
    productCard.className = additionalClass ? `col ${additionalClass}` : 'col';
    
    productCard.innerHTML = `
      <div class="product-item">
        <figure>
          <a href="index.html" title="Product Title">
            <img src="${product.img}" alt="${product.name}" class="tab-image">
          </a>
        </figure>
        <div class="d-flex flex-column text-center">
          <h3 class="fs-6 fw-normal">${product.name}</h3>
          <div>
            <span class="rating">
              <svg width="18" height="18" class="text-warning"><use xlink:href="#star-full"></use></svg>
              <svg width="18" height="18" class="text-warning"><use xlink:href="#star-full"></use></svg>
              <svg width="18" height="18" class="text-warning"><use xlink:href="#star-full"></use></svg>
              <svg width="18" height="18" class="text-warning"><use xlink:href="#star-full"></use></svg>
              <svg width="18" height="18" class="text-warning"><use xlink:href="#star-half"></use></svg>
            </span>
            <span>(222)</span>
          </div>
          <div class="d-flex justify-content-center align-items-center gap-2">
            <del>${product.orgPrice}</del>
            <span class="text-dark fw-semibold">$${product.price}</span>
            <span class="badge border border-dark-subtle rounded-0 fw-normal px-1 fs-7 lh-1 text-body-tertiary">10% OFF</span>
          </div>
          <h3 class="fs-6 fw-normal">Remaining amount ${product.stock}</h3>
          <div class="button-area p-3 pt-0">
            <div class="row g-1 mt-2">
              <div class="col-3">
                <input type="number" min="1" max="${product.stock}" id="itemCounter${product.id}" 
                       name="quantity" class="form-control border-dark-subtle input-number quantity" 
                       value="1" ${isOutOfStock ? 'disabled' : ''}>
              </div>
              <div class="col-7">
                <a href="#" class="add-to-cart btn btn-primary rounded-1 p-2 fs-7 btn-cart ${isOutOfStock ? 'disabled' : ''}" 
                   style="${isOutOfStock ? 'pointer-events: none; opacity: 0.5;' : ''}">
                  <svg width="18" height="18"><use xlink:href="#cart"></use></svg>
                  <span>${isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                </a>
              </div>
              <div class="col-2">
                <a href="#" class="add-to-wish btn btn-outline-dark rounded-1 p-2 fs-6">
                  <svg width="18" height="18"><use xlink:href="#heart"></use></svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    productContainer.appendChild(productCard);

    if (!isOutOfStock) {
      productCard.querySelector('.add-to-cart').addEventListener('click', (e) => {
        e.preventDefault();
        const quantity = parseInt(productCard.querySelector(`#itemCounter${product.id}`).value);
        addToCart(product, quantity);
      });
    }

    productCard.querySelector('.add-to-wish').addEventListener('click', (e) => {
      e.preventDefault();
      addToWish(product);
    });
  });
}

// Add to Cart Function
function addToCart(product, quantity = 1, fromWishlist = false) {
  if (product.stock < quantity) {
    alert(`Only ${product.stock} items available in stock`);
    return;
  }

  const cartItem = cart.find(item => item.id === product.id);
  
  if (cartItem) {
    cartItem.quantity += quantity;
  } else {
    const productCopy = {...product, quantity};
    cart.push(productCopy);
    updateCartCount();
  }

  // Update stock and remove from wishlist if needed
  if (!fromWishlist) {
    product.stock -= quantity;
    if (product.stock <= 0) {
      product.inStock = false;
    }
    displayProducts();
  } else {
    // Remove from wishlist when adding to cart
    removeFromWishlist(product.id);
  }

  updateCartView();
}


// Update Cart Count
function updateCartCount() {
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  document.getElementById('cartCount').textContent = cartCount;
  document.getElementById('cartCount2').textContent = cartCount;
}

// Update Cart View

function updateCartView() {
  const productContainer = document.getElementById('viewCart');
  productContainer.innerHTML = `
    <li class="list-group-item">
      <div class="row fw-bold">
        <div class="col">Product Name</div>
        <div class="col text-end">Price</div>
        <div class="col text-end">Quantity</div>
      </div>
    </li>
  `;
  
  let currentTotal = 0;
  
  cart.forEach(product => {
    currentTotal += product.price * product.quantity;
    const cartCard = document.createElement('li');
    cartCard.className = 'list-group-item';
    cartCard.innerHTML = `
      <div class="row">
        <div class="col">${product.name}</div>
        <div class="col text-end">$${product.price.toFixed(2)}</div>
        <div class="col text-end">${product.quantity}</div>
      </div>
    `;
    productContainer.appendChild(cartCard);
  });

  // Add total row (only one total)
  const totalRow = document.createElement('li');
  totalRow.className = 'list-group-item fw-bold';
  totalRow.innerHTML = `
    <div class="row">
      <div class="col">Total (USD)</div>
      <div class="col text-end"></div>
      <div class="col text-end">$${currentTotal.toFixed(2)}</div>
    </div>
  `;
  productContainer.appendChild(totalRow);

  // Remove this line to avoid duplicate total display
  // document.getElementById("viewTotal").textContent = `$${currentTotal.toFixed(2)}`;
}

// Add to Wishlist Function
function addToWish(product) {
  if (wish.some(item => item.id === product.id)) {
    alert("This item is already in your wishlist!");
    return;
  }

  const productCopy = {...product};
  wish.push(productCopy);
  updateWishlistCount();
  updateWishlistView();
}

// Update Wishlist Count
function updateWishlistCount() {
  document.getElementById('wishCount').textContent = wish.length;
}

// Update Wishlist View
function updateWishlistView() {
  const productContainer = document.getElementById('wishView');
  productContainer.innerHTML = '';

  wish.forEach(product => {
    const isOutOfStock = product.stock <= 0;
    const wishRow = document.createElement('tr');
    wishRow.innerHTML = `
      <td><img src="${product.img}" alt="${product.name}" class="img-fluid" style="max-width:80px"></td>
      <td>${product.name}</td>
      <td>$${product.price.toFixed(2)}</td>
      <td>
        <input type="number" min="1" max="${product.stock}" value="1" 
               class="form-control form-control-sm" style="width:70px" 
               ${isOutOfStock ? 'disabled' : ''}>
      </td>
      <td>
        <button class="btn btn-sm btn-primary add-to-cart-from-wish" 
                data-id="${product.id}" 
                ${isOutOfStock ? 'disabled style="pointer-events:none;opacity:0.5"' : ''}>
          ${isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </td>
      <td>
        <button class="btn btn-sm btn-outline-danger remove-from-wish" 
                data-id="${product.id}">×</button>
      </td>
    `;
    productContainer.appendChild(wishRow);
  });

  // Add event listeners for wishlist buttons
  document.querySelectorAll('.add-to-cart-from-wish:not([disabled])').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = e.target.dataset.id;
      const product = wish.find(p => p.id == productId);
      const quantityInput = e.target.closest('tr').querySelector('input');
      const quantity = parseInt(quantityInput.value);
      
      if (quantity > product.stock) {
        alert(`Only ${product.stock} items available in stock`);
        return;
      }
      
      addToCart(product, quantity, true);
    });
  });

  document.querySelectorAll('.remove-from-wish').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = e.target.dataset.id;
      const index = wish.findIndex(item => item.id == productId);
      
      if (index !== -1) {
        wish.splice(index, 1);
        updateWishlistCount();
        updateWishlistView();
      }
    });
  });
}

// Navigation Event Listeners
document.getElementById("cartLink").addEventListener("click", function() {
  document.getElementById("cartHeader").textContent = "Your cart";
  document.getElementById("cartCount2").style.display = "block";
  document.getElementById("listHeader").style.display = "block";
  document.getElementById("viewCart").style.display = "block";
  document.getElementById("wishTable").style.display = "none";
  document.getElementById("checkoutForm").style.display = "none";
  document.getElementById("purchase-summary").style.display = "none";
  document.getElementById("totalusd").style.display = "block";
  document.getElementById("totalusd").style.visibility = "visible";
  document.getElementById("checkoutBtn").textContent = "Continue to checkout";
  document.getElementById("checkoutBtn").style.display = "block";
  document.getElementById("confirmpage").style.display = "none";
  document.getElementById("emptyCart").style.display = "none";
  document.getElementById("cartHeader").parentElement.classList.replace('justify-content-center', 'justify-content-between');
  document.getElementById("cartHeader").style.fontSize = "24px";
});

document.getElementById("wishlistLink").addEventListener("click", function() {
  document.getElementById("cartHeader").textContent = "Your wishlist";
  document.getElementById("cartCount2").style.display = "block";
  document.getElementById("listHeader").style.display = "none";
  document.getElementById("viewCart").style.display = "none";
  document.getElementById("wishTable").style.display = "block";
  document.getElementById("checkoutForm").style.display = "none";
  document.getElementById("purchase-summary").style.display = "none";
  document.getElementById("totalusd").style.display = "none";
  document.getElementById("totalusd").style.visibility = "hidden";
  document.getElementById("checkoutBtn").style.display = "none";
  document.getElementById("confirmpage").style.display = "none";
  document.getElementById("emptyCart").style.display = "none";
  document.getElementById("cartHeader").parentElement.classList.replace('justify-content-center', 'justify-content-between');
  document.getElementById("cartHeader").style.fontSize = "24px";
  updateWishlistView();
});

// Checkout Functions
document.getElementById("checkoutBtn").addEventListener("click", checkout);

function checkout() {
  if (cart.length === 0) {
    document.getElementById("emptyCart").style.display = "block";
    document.getElementById('emptyCart').textContent = "You must add an item to your cart";
    document.getElementById('emptyCart').className = "bg-danger";
    return;
  }

  // Calculate fresh totals
  const currentTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingCost = 40;
  const grandTotal = currentTotal + shippingCost;

  // Update UI
  document.getElementById("cartHeader").textContent = "Checkout";
  document.getElementById("cartCount2").style.display = "none";
  document.getElementById("listHeader").style.display = "none";
  document.getElementById("viewCart").style.display = "none";
  document.getElementById("checkoutBtn").style.display = "none";
  document.getElementById("checkoutForm").style.display = "block";
  document.getElementById("purchase-summary").style.display = "block";
  document.getElementById("totalusd").style.display = "none";
  document.getElementById("totalusd").style.visibility = "hidden";

  // Update summary
  const summaryContainer = document.getElementById('ourSummary');
  summaryContainer.innerHTML = '';
  
  cart.forEach(product => {
    const summaryCard = document.createElement('div');
    summaryCard.className = 'mb-2';
    summaryCard.innerHTML = `
      <div class="d-flex justify-content-between">
        <div>
          <p class="my-0 fw-bold">${product.name}</p>
          <small class="text-muted">Qty: ${product.quantity}</small>
        </div>
        <span class="fw-bold">$${(product.price * product.quantity).toFixed(2)}</span>
      </div>
    `;
    summaryContainer.appendChild(summaryCard);
  });
  
  // Update totals - THIS WAS THE MAIN FIX
  document.getElementById("product-price").textContent = `$${currentTotal.toFixed(2)}`;
  document.getElementById("shipping").textContent = `$${shippingCost.toFixed(2)}`;
  document.getElementById("total").textContent = `$${grandTotal.toFixed(2)}`;
}

// Remove from Wishlist Function
function removeFromWishlist(productId) {
  const index = wish.findIndex(item => item.id == productId);
  if (index !== -1) {
    wish.splice(index, 1);
    updateWishlistCount();
    updateWishlistView();
  }
}

// Final Check
document.getElementById("finalcheck").addEventListener("click", function(e) {
  const form = document.getElementById("checkoutForm");
  e.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  document.getElementById("cartHeader").textContent = "Confirmation";
  document.getElementById("cartHeader").parentElement.classList.replace('justify-content-between', 'justify-content-center');
  document.getElementById("cartCount2").style.display = "none";
  document.getElementById("listHeader").style.display = "none";
  document.getElementById("viewCart").style.display = "none";
  document.getElementById("checkoutBtn").style.display = "none";
  document.getElementById("checkoutForm").style.display = "none";
  document.getElementById("purchase-summary").style.display = "none";
  document.getElementById("totalusd").style.display = "none";
  document.getElementById("totalusd").style.visibility = "hidden";
  document.getElementById("confirmpage").style.display = "block";
  document.getElementById("cartHeader").style.fontSize = "30px";

  // Clear cart after successful purchase
  cart.length = 0;
  updateCartCount();
  updateCartView();
});