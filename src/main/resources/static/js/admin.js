// Traditional Food Factory - Staff Portal Management Logic

const API_BASE = window.location.origin.includes(':8080') ? '/api' : 'http://localhost:8080/api';

// State
let orders = [];
let menuItems = [];
let activeTab = 'orders'; // 'orders' or 'menu'
let activeOrderFilter = 'ALL';
let ordersPollInterval = null;

// DOM Elements
const tabOrdersBtn = document.getElementById('tab-orders-btn');
const tabMenuBtn = document.getElementById('tab-menu-btn');
const ordersSection = document.getElementById('orders-section');
const menuSection = document.getElementById('menu-management-section');
const ordersBoardGrid = document.getElementById('orders-board-grid');
const menuTableBody = document.getElementById('menu-table-body');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// Modal Elements
const openAddModalBtn = document.getElementById('open-add-modal-btn');
const dishModalOverlay = document.getElementById('dish-modal-overlay');
const dishModal = document.getElementById('dish-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const dishForm = document.getElementById('dish-form');
const modalTitle = document.getElementById('modal-title');
const dishIdInput = document.getElementById('dish-id');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    switchTab('orders');
    setupEventListeners();
});

function setupEventListeners() {
    // Tab switching
    tabOrdersBtn.addEventListener('click', () => switchTab('orders'));
    tabMenuBtn.addEventListener('click', () => switchTab('menu'));

    // Order status filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            activeOrderFilter = e.target.getAttribute('data-filter');
            renderOrdersBoard();
        });
    });

    // Add Dish Modal
    openAddModalBtn.addEventListener('click', () => openDishModal());
    closeModalBtn.addEventListener('click', closeDishModal);
    dishModalOverlay.addEventListener('click', closeDishModal);
    dishForm.addEventListener('submit', handleDishFormSubmit);
}

// Tab switcher
function switchTab(tab) {
    activeTab = tab;
    if (tab === 'orders') {
        tabOrdersBtn.classList.add('active');
        tabMenuBtn.classList.remove('active');
        ordersSection.classList.remove('hidden');
        menuSection.classList.add('hidden');
        
        fetchOrders();
        // Start polling orders
        if (ordersPollInterval) clearInterval(ordersPollInterval);
        ordersPollInterval = setInterval(fetchOrders, 8000);
    } else {
        tabMenuBtn.classList.add('active');
        tabOrdersBtn.classList.remove('active');
        menuSection.classList.remove('hidden');
        ordersSection.classList.add('hidden');
        
        // Stop polling orders
        if (ordersPollInterval) clearInterval(ordersPollInterval);
        ordersPollInterval = null;

        fetchMenu();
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

// --- ACTIVE ORDERS CONTROLLER ---

async function fetchOrders() {
    try {
        const response = await fetch(`${API_BASE}/orders`);
        if (!response.ok) throw new Error('Could not fetch orders');
        orders = await response.json();
        renderOrdersBoard();
    } catch (error) {
        console.error(error);
        ordersBoardGrid.innerHTML = `
            <div class="loading-spinner-container">
                <p style="color: var(--danger)">Connection to database failed. Please ensure MongoDB local service is running.</p>
            </div>
        `;
    }
}

function renderOrdersBoard() {
    let filtered = orders;
    if (activeOrderFilter !== 'ALL') {
        filtered = orders.filter(o => o.status === activeOrderFilter);
    } else {
        // By default show PENDING, PREPARING, and COMPLETED orders. 
        // Maybe hide CANCELLED orders from the main "All" view to avoid clutter
        filtered = orders.filter(o => o.status !== 'CANCELLED');
    }

    if (filtered.length === 0) {
        ordersBoardGrid.innerHTML = `
            <div class="loading-spinner-container">
                <p>No orders in this category.</p>
            </div>
        `;
        return;
    }

    ordersBoardGrid.innerHTML = filtered.map(order => {
        const orderDate = new Date(order.orderTime);
        const timeStr = orderDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + 
                        ` (${orderDate.toLocaleDateString()})`;

        return `
            <div class="order-board-card status-${order.status} glass-panel">
                <div class="card-header-row">
                    <div class="guest-info">
                        <h4>${order.customerName}</h4>
                        <span>${order.tableNumber}</span>
                    </div>
                    <span class="status-badge ${order.status}">${order.status}</span>
                </div>
                <div class="order-time-label">Placed at: ${timeStr}</div>
                <div class="order-card-items">
                    ${order.items.map(item => `
                        <div class="order-card-item">
                            <span>${item.quantity}x ${item.name}</span>
                            <span>₹${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-card-footer">
                    <span class="order-card-price">₹${order.totalPrice.toFixed(2)}</span>
                    <div class="order-actions">
                        ${getActionButtonsForStatus(order.id, order.status)}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function getActionButtonsForStatus(id, status) {
    if (status === 'PENDING') {
        return `
            <button class="action-btn prepare" onclick="updateOrderStatus('${id}', 'PREPARING')">Cook</button>
            <button class="action-btn cancel" onclick="updateOrderStatus('${id}', 'CANCELLED')">Cancel</button>
        `;
    } else if (status === 'PREPARING') {
        return `
            <button class="action-btn serve" onclick="updateOrderStatus('${id}', 'COMPLETED')">Serve</button>
        `;
    }
    return ''; // Finished or cancelled orders need no actions
}

window.updateOrderStatus = async function(id, newStatus) {
    try {
        const response = await fetch(`${API_BASE}/orders/${id}/status?status=${newStatus}`, {
            method: 'PUT'
        });
        if (!response.ok) throw new Error('Status update failed');
        
        showToast(`Order status updated to ${newStatus}`);
        fetchOrders();
    } catch (error) {
        console.error(error);
        alert('Failed to update order status.');
    }
};

// --- MENU MANAGEMENT CONTROLLER ---

async function fetchMenu() {
    try {
        const response = await fetch(`${API_BASE}/menu`);
        if (!response.ok) throw new Error('Failed to load menu items');
        menuItems = await response.json();
        renderMenuInventoryTable();
    } catch (error) {
        console.error(error);
        menuTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--danger)">Connection to server failed.</td>
            </tr>
        `;
    }
}

function renderMenuInventoryTable() {
    if (menuItems.length === 0) {
        menuTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center;">No dishes in the inventory database yet.</td>
            </tr>
        `;
        return;
    }

    menuTableBody.innerHTML = menuItems.map(item => `
        <tr>
            <td>
                <img src="${item.imageUrl}" alt="${item.name}" class="table-img" onerror="this.src='/images/truffle_pasta.png'">
            </td>
            <td>
                <strong style="color: var(--text-main); font-size: 15px;">${item.name}</strong>
                <p style="font-size: 12px; color: var(--text-muted); max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.description}</p>
            </td>
            <td><span class="status-badge" style="background: rgba(255,255,255,0.05); color: var(--text-main);">${item.category}</span></td>
            <td style="font-weight: 600; color: var(--primary);">₹${item.price.toFixed(2)}</td>
            <td>
                <label class="switch">
                    <input type="checkbox" ${item.available ? 'checked' : ''} onchange="toggleDishAvailability('${item.id}', this.checked)">
                    <span class="slider"></span>
                </label>
            </td>
            <td>
                <div style="display: flex; gap: 4px;">
                    <button class="action-icon-btn" onclick="openDishModal('${item.id}')" style="color: var(--primary)" title="Edit">
                        <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                    </button>
                    <button class="action-icon-btn" onclick="deleteDish('${item.id}')" title="Delete">
                        <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

window.toggleDishAvailability = async function(id, available) {
    try {
        const response = await fetch(`${API_BASE}/menu/${id}/availability?available=${available}`, {
            method: 'PATCH'
        });
        if (!response.ok) throw new Error('Failed to update availability');
        showToast('Dish availability updated');
    } catch (error) {
        console.error(error);
        alert('Failed to update dish availability.');
        fetchMenu(); // Revert checkbox in UI on failure
    }
};

window.deleteDish = async function(id) {
    const dish = menuItems.find(item => item.id === id);
    if (!dish) return;

    if (!confirm(`Are you sure you want to permanently delete "${dish.name}" from the menu database?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/menu/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Deletion failed');
        
        showToast(`"${dish.name}" was deleted successfully`);
        fetchMenu();
    } catch (error) {
        console.error(error);
        alert('Failed to delete dish.');
    }
};

// Add / Edit Modal Controls

function openDishModal(id = null) {
    dishForm.reset();
    dishIdInput.value = '';

    if (id) {
        // Edit Mode
        const item = menuItems.find(item => item.id === id);
        if (!item) return;

        modalTitle.innerText = "Edit Gourmet Dish";
        dishIdInput.value = item.id;
        document.getElementById('dish-name').value = item.name;
        document.getElementById('dish-category').value = item.category;
        document.getElementById('dish-price').value = item.price;
        document.getElementById('dish-description').value = item.description;
        document.getElementById('dish-image').value = item.imageUrl;
        document.getElementById('dish-available').checked = item.available;
    } else {
        // Add Mode
        modalTitle.innerText = "Add Premium Dish";
        document.getElementById('dish-image').value = "/images/truffle_pasta.png";
        document.getElementById('dish-available').checked = true;
    }

    dishModal.classList.remove('hidden');
    dishModalOverlay.classList.remove('hidden');
}

function closeDishModal() {
    dishModal.classList.add('hidden');
    dishModalOverlay.classList.add('hidden');
}

async function handleDishFormSubmit(e) {
    e.preventDefault();

    const id = dishIdInput.value;
    const name = document.getElementById('dish-name').value.trim();
    const category = document.getElementById('dish-category').value;
    const price = parseFloat(document.getElementById('dish-price').value);
    const description = document.getElementById('dish-description').value.trim();
    const imageUrl = document.getElementById('dish-image').value.trim();
    const available = document.getElementById('dish-available').checked;

    const payload = {
        name,
        category,
        price,
        description,
        imageUrl,
        available
    };

    const isEdit = id !== '';
    const url = isEdit ? `${API_BASE}/menu/${id}` : `${API_BASE}/menu`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error('Save failed');

        showToast(isEdit ? 'Dish details updated!' : 'Premium dish added to menu!');
        closeDishModal();
        fetchMenu();
    } catch (error) {
        console.error(error);
        alert('Failed to save dish. Please verify input formats and connections.');
    }
}
