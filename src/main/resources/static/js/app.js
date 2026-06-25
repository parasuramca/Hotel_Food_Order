// Traditional Food Factory - Gourmet Hotel Food Order App Logic

// API Configuration
const API_BASE = window.location.origin.includes(':8080') ? '/api' : 'http://localhost:8080/api';

// Application State
let menuItems = [];
let cart = [];
let trackingInterval = null;
let currentTrackingOrderId = null;

// DOM Elements
const menuItemsGrid = document.getElementById('menu-items-grid');
const searchInput = document.getElementById('menu-search-input');
const categoriesContainer = document.getElementById('categories-container');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartTrigger = document.getElementById('cart-drawer-trigger');
const cartClose = document.getElementById('cart-drawer-close');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartItemCount = document.getElementById('cart-item-count');
const billSubtotal = document.getElementById('bill-subtotal');
const billTax = document.getElementById('bill-tax');
const billTotal = document.getElementById('bill-total');
const checkoutForm = document.getElementById('checkout-form');
const checkoutSection = document.getElementById('checkout-section');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// Tracker DOM Elements
const trackerSection = document.getElementById('tracker-section');
const trackerLink = document.getElementById('nav-tracker-link');
const trackerOrderId = document.getElementById('tracker-order-id');
const trackerCustomerName = document.getElementById('tracker-customer-name');
const trackerTableNumber = document.getElementById('tracker-table-number');
const trackerTotalPrice = document.getElementById('tracker-total-price');
const trackerItemsSummary = document.getElementById('tracker-items-summary');

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    fetchMenu();
    loadCartFromStorage();
    setupEventListeners();
    checkExistingTracking();
});

// Event Listeners
function setupEventListeners() {
    // Search filter
    searchInput.addEventListener('input', filterAndRenderMenu);

    // Category filter
    categoriesContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('category-btn')) {
            document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            filterAndRenderMenu();
        }
    });

    // Cart Drawer Toggle
    cartTrigger.addEventListener('click', toggleCartDrawer);
    cartClose.addEventListener('click', toggleCartDrawer);
    cartOverlay.addEventListener('click', toggleCartDrawer);

    // Checkout Submit
    checkoutForm.addEventListener('submit', handleCheckout);
}

// Fetch Menu from API
async function fetchMenu() {
    try {
        const response = await fetch(`${API_BASE}/menu?available=true`);
        if (!response.ok) throw new Error('Failed to load menu');
        menuItems = await response.json();
        filterAndRenderMenu();
    } catch (error) {
        console.error(error);
        menuItemsGrid.innerHTML = `
            <div class="loading-spinner-container">
                <p style="color: var(--danger);">Unable to connect to the kitchen. Please check if backend is running.</p>
            </div>
        `;
    }
}

// Filter and Render Menu Items
function filterAndRenderMenu() {
    const searchQuery = searchInput.value.toLowerCase().trim();
    const activeCategoryBtn = document.querySelector('.category-btn.active');
    const selectedCategory = activeCategoryBtn ? activeCategoryBtn.getAttribute('data-category') : 'all';

    const filtered = menuItems.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery) || 
                              item.description.toLowerCase().includes(searchQuery);
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    renderMenu(filtered);
}

// Render Menu Cards
function renderMenu(items) {
    if (items.length === 0) {
        menuItemsGrid.innerHTML = `
            <div class="loading-spinner-container">
                <p>No culinary selections match your search.</p>
            </div>
        `;
        return;
    }

    menuItemsGrid.innerHTML = items.map(item => `
        <div class="menu-card glass-panel">
            <div class="card-img-wrapper">
                <img src="${item.imageUrl}" alt="${item.name}" class="menu-card-img" onerror="this.src='/images/truffle_pasta.png'">
                <span class="card-category-badge">${item.category}</span>
            </div>
            <div class="card-content">
                <h3 class="card-title">${item.name}</h3>
                <p class="card-description">${item.description}</p>
                <div class="card-footer">
                    <span class="card-price">₹${item.price.toFixed(2)}</span>
                    ${item.available ? `
                        <button class="card-add-btn" onclick="addToCart('${item.id}')" aria-label="Add to order">
                            <svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
                        </button>
                    ` : `
                        <span class="out-of-stock-label">Out of Stock</span>
                    `}
                </div>
            </div>
        </div>
    `).join('');
}

// Add Item to Cart
window.addToCart = function(id) {
    const item = menuItems.find(i => i.id === id);
    if (!item) return;

    const existing = cart.find(c => c.menuItemId === id);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            menuItemId: item.id,
            name: item.name,
            price: item.price,
            quantity: 1
        });
    }

    updateCartUI();
    saveCartToStorage();
    showToast(`Added ${item.name} to order`);
};

// Remove/Decrement Item in Cart
window.changeQuantity = function(id, delta) {
    const cartItem = cart.find(c => c.menuItemId === id);
    if (!cartItem) return;

    cartItem.quantity += delta;
    if (cartItem.quantity <= 0) {
        cart = cart.filter(c => c.menuItemId !== id);
    }

    updateCartUI();
    saveCartToStorage();
};

// Update Cart Drawer UI
function updateCartUI() {
    // Total count badge
    const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartItemCount.innerText = totalItemsCount;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart-message">
                <svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
                <p>Select delicious dishes from the menu to build your order.</p>
            </div>
        `;
        checkoutSection.classList.add('hidden');
        return;
    }

    checkoutSection.classList.remove('hidden');

    // Render list
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-detail">
                <h4 class="cart-item-title">${item.name}</h4>
                <span class="cart-item-price">₹${(item.price * item.quantity).toFixed(2)}</span>
            </div>
            <div class="cart-item-qty">
                <button class="qty-btn" onclick="changeQuantity('${item.menuItemId}', -1)">-</button>
                <span class="qty-val">${item.quantity}</span>
                <button class="qty-btn" onclick="changeQuantity('${item.menuItemId}', 1)">+</button>
            </div>
        </div>
    `).join('');

    // Bill Math
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.10; // 10% tax
    const total = subtotal + tax;

    billSubtotal.innerText = `₹${subtotal.toFixed(2)}`;
    billTax.innerText = `₹${tax.toFixed(2)}`;
    billTotal.innerText = `₹${total.toFixed(2)}`;
}

// Open/Close Cart Drawer
function toggleCartDrawer() {
    cartDrawer.classList.toggle('active');
    cartOverlay.classList.toggle('active');
}

// Storage Helpers
function saveCartToStorage() {
    localStorage.setItem('laura_cart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    const saved = localStorage.getItem('laura_cart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartUI();
    }
}

// Show Alert Toast
function showToast(message) {
    toastMessage.innerText = message;
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 2500);
}

// Submit Order / Checkout
async function handleCheckout(e) {
    e.preventDefault();

    const customerName = document.getElementById('customerName').value.trim();
    const tableNumber = document.getElementById('tableNumber').value.trim();
    const submitBtn = document.getElementById('place-order-submit-btn');

    if (!customerName || !tableNumber || cart.length === 0) return;

    submitBtn.disabled = true;
    submitBtn.innerText = "Submitting Order...";

    // Calculate frontend total (for confirmation)
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.10;
    const total = subtotal + tax;

    const orderPayload = {
        customerName: customerName,
        tableNumber: tableNumber,
        items: cart,
        totalPrice: parseFloat(total.toFixed(2))
    };

    try {
        const response = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderPayload)
        });

        if (!response.ok) throw new Error('Could not submit order');
        const createdOrder = await response.json();

        // Clear cart
        cart = [];
        saveCartToStorage();
        updateCartUI();
        toggleCartDrawer();

        // Save tracking order ID
        localStorage.setItem('laura_tracking_order_id', createdOrder.id);
        
        showToast("Order placed successfully! Cooking will begin shortly.");
        
        // Load tracking dashboard
        startTrackingOrder(createdOrder.id);

    } catch (error) {
        console.error(error);
        alert("Failed to submit order. Please verify connection and try again.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = "Place Order";
    }
}

// --- Order Tracking Logic ---

function checkExistingTracking() {
    const existingId = localStorage.getItem('laura_tracking_order_id');
    if (existingId) {
        startTrackingOrder(existingId);
    }
}

function startTrackingOrder(orderId) {
    currentTrackingOrderId = orderId;
    trackerSection.classList.remove('hidden');
    trackerLink.classList.remove('hidden');
    trackerLink.classList.add('active');
    document.querySelector('.nav-link[href="#menu-section"]').classList.remove('active');

    // Scroll to tracker
    setTimeout(() => {
        trackerSection.scrollIntoView({ behavior: 'smooth' });
    }, 300);

    // Initial fetch
    fetchTrackingUpdate();

    // Clear existing timer if any
    if (trackingInterval) clearInterval(trackingInterval);
    
    // Poll every 5 seconds
    trackingInterval = setInterval(fetchTrackingUpdate, 5000);
}

async function fetchTrackingUpdate() {
    if (!currentTrackingOrderId) return;

    try {
        const response = await fetch(`${API_BASE}/orders/${currentTrackingOrderId}`);
        if (response.status === 404) {
            // Order was deleted or not found
            stopTracking();
            return;
        }
        if (!response.ok) throw new Error('Tracking load failed');
        const order = await response.json();

        // Update Tracker Details
        trackerOrderId.innerText = `Order ID: #${order.id.slice(-6).toUpperCase()}`;
        trackerCustomerName.innerText = order.customerName;
        trackerTableNumber.innerText = order.tableNumber;
        trackerTotalPrice.innerText = `₹${order.totalPrice.toFixed(2)}`;

        // Render ordered items summary
        trackerItemsSummary.innerHTML = `
            <h4 style="font-size: 14px; margin-bottom: 12px; font-family: var(--font-sans)">Items Ordered</h4>
            ${order.items.map(item => `
                <div class="tracker-summary-item">
                    <span>${item.quantity}x ${item.name}</span>
                    <span>₹${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `).join('')}
        `;

        // Update Timeline
        updateTimelineUI(order.status, order.orderTime);

        // If completed or cancelled, stop polling
        if (order.status === 'COMPLETED' || order.status === 'CANCELLED') {
            clearInterval(trackingInterval);
            trackingInterval = null;
            if (order.status === 'COMPLETED') {
                showToast("Your food has been served! Enjoy your meal.");
            } else {
                showToast("Your order was cancelled by the kitchen.");
            }
        }

    } catch (error) {
        console.error('Tracking update failed:', error);
    }
}

function updateTimelineUI(status, orderTime) {
    const steps = ['PENDING', 'PREPARING', 'COMPLETED'];
    const currentIdx = steps.indexOf(status);

    // Cancelled is a special case
    if (status === 'CANCELLED') {
        steps.forEach(step => {
            const stepEl = document.getElementById(`step-${step}`);
            stepEl.classList.remove('active', 'completed');
        });
        const pendingEl = document.getElementById('step-PENDING');
        pendingEl.classList.add('completed');
        document.getElementById('time-PENDING').innerText = "Cancelled";
        return;
    }

    const formattedTime = new Date(orderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    steps.forEach((step, idx) => {
        const stepEl = document.getElementById(`step-${step}`);
        const timeEl = document.getElementById(`time-${step}`);
        
        stepEl.classList.remove('active', 'completed');

        if (idx < currentIdx) {
            stepEl.classList.add('completed');
            timeEl.innerText = "Done";
        } else if (idx === currentIdx) {
            stepEl.classList.add('active');
            timeEl.innerText = formattedTime;
        } else {
            timeEl.innerText = "-";
        }
    });
}

function stopTracking() {
    if (trackingInterval) clearInterval(trackingInterval);
    trackingInterval = null;
    currentTrackingOrderId = null;
    localStorage.removeItem('laura_tracking_order_id');
    trackerSection.classList.add('hidden');
    trackerLink.classList.add('hidden');
    document.querySelector('.nav-link[href="#menu-section"]').classList.add('active');
}
