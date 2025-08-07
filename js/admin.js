// Admin Credentials
const ADMIN_CREDENTIALS = {
    email: 'admin@foodhub.com',
    password: 'Admin@123'
};

// DOM Elements
const loginContainer = document.getElementById('loginContainer');
const adminDashboard = document.getElementById('adminDashboard');
const adminLoginForm = document.getElementById('adminLoginForm');
const logoutBtn = document.getElementById('logoutBtn');
const resetDemoBtn = document.getElementById('resetDemoBtn');
const orderStatusFilter = document.getElementById('orderStatusFilter');
const recentOrdersTable = document.getElementById('recentOrdersTable');
const searchInput = document.querySelector('.search-bar input');

// Navigation
const navItems = document.querySelectorAll('.nav-item');
const contentSections = document.querySelectorAll('.content-section');

// Stats Elements
const totalOrdersElement = document.getElementById('totalOrders');
const pendingOrdersElement = document.getElementById('pendingOrders');
const deliveredOrdersElement = document.getElementById('deliveredOrders');
const totalRevenueElement = document.getElementById('totalRevenue');

// Admin State
let isAdminLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
let currentSection = 'dashboard';

// Initialize orders array
let orders = [];

// Load orders from localStorage
function loadOrders() {
    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) {
        orders = JSON.parse(savedOrders);
    }
}

// Save orders to localStorage
function saveOrders() {
    localStorage.setItem('orders', JSON.stringify(orders));
}

// Display orders in the admin panel
function displayOrders() {
    const orderList = document.getElementById('orderList');
    if (!orderList) return;

    if (orders.length === 0) {
        orderList.innerHTML = '<p class="no-orders">No orders found</p>';
        return;
    }

    orderList.innerHTML = orders.map(order => `
        <div class="order-item">
            <div class="order-header">
                <h3>Order #${order.orderId}</h3>
                <span class="order-date">${new Date(order.date).toLocaleString()}</span>
            </div>
            <div class="order-details">
                <p><strong>Customer:</strong> ${order.customerName}</p>
                <p><strong>Email:</strong> ${order.email}</p>
                <p><strong>Total:</strong> ₹${order.total}</p>
            </div>
        </div>
    `).join('');
}

// Initialize Admin Panel
function initializeAdmin() {
    // Load initial data
    loadOrders();
    displayOrders();

    // Add event listeners for navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            // Hide all sections
            document.querySelectorAll('.content-section').forEach(section => {
                section.style.display = 'none';
            });
            // Remove active class from all links
            document.querySelectorAll('.nav-link').forEach(navLink => {
                navLink.classList.remove('active');
            });
            // Show selected section and mark link as active
            const targetId = link.getAttribute('data-section');
            document.getElementById(targetId).style.display = 'block';
            link.classList.add('active');

            // Refresh data when switching to a section
            switch(targetId) {
                case 'ordersSection':
                    displayOrders();
                    break;
            }
        });
    });

    // Show dashboard by default
    document.getElementById('dashboardSection').style.display = 'block';
    document.querySelector('[data-section="dashboardSection"]').classList.add('active');

    // Add event listeners for search and filter
    setupSearchAndFilter();

    if (isAdminLoggedIn) {
        showAdminDashboard();
    } else {
        showLoginForm();
    }
}

// Show/Hide Containers
function showAdminDashboard() {
    loginContainer.style.display = 'none';
    adminDashboard.style.display = 'flex';
}

function showLoginForm() {
    loginContainer.style.display = 'flex';
    adminDashboard.style.display = 'none';
}

// Navigation Functionality
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = item.getAttribute('data-section');
        switchSection(section);
    });
});

function switchSection(sectionId) {
    // Update navigation
    navItems.forEach(item => {
        if (item.getAttribute('data-section') === sectionId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Update content sections
    contentSections.forEach(section => {
        if (section.id === `${sectionId}Section`) {
            section.classList.add('active');
            section.style.display = 'block';
        } else {
            section.classList.remove('active');
            section.style.display = 'none';
        }
    });

    // Load section specific data
    switch (sectionId) {
        case 'dashboard':
            break;
        case 'orders':
            displayOrders();
            break;
    }

    currentSection = sectionId;
}

// Admin Login
adminLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // Simple admin validation (replace with proper authentication in production)
    if (email === 'admin@rabdi.com' && password === 'admin123') {
        isAdminLoggedIn = true;
        localStorage.setItem('adminLoggedIn', 'true');
        showAdminDashboard();
        showNotification('Welcome back, Admin!', 'success');
    } else {
        showNotification('Invalid credentials', 'error');
    }
});

// Admin Logout
logoutBtn.addEventListener('click', () => {
    isAdminLoggedIn = false;
    localStorage.removeItem('adminLoggedIn');
    showLoginForm();
    showNotification('Logged out successfully', 'success');
});

// Load Dashboard Data
function loadDashboardData() {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    // Update stats
    totalOrdersElement.textContent = orders.length;
    pendingOrdersElement.textContent = orders.filter(order => order.status === 'Pending').length;
    deliveredOrdersElement.textContent = orders.filter(order => order.status === 'Delivered').length;
    
    const totalRevenue = orders
        .filter(order => order.status !== 'Cancelled')
        .reduce((sum, order) => sum + order.total, 0);
    totalRevenueElement.textContent = `₹${totalRevenue}`;

    // Load recent orders
    loadRecentOrders(orders);
}

// Load Recent Orders
function loadRecentOrders(orders = null) {
    if (!orders) {
        orders = JSON.parse(localStorage.getItem('orders')) || [];
    }

    // Apply filter if selected
    const filterValue = orderStatusFilter.value;
    if (filterValue !== 'all') {
        orders = orders.filter(order => order.status.toLowerCase() === filterValue);
    }

    // Apply search if there's a search term
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        orders = orders.filter(order => 
            order.orderId.toLowerCase().includes(searchTerm) ||
            order.customerName.toLowerCase().includes(searchTerm) ||
            order.customerEmail.toLowerCase().includes(searchTerm)
        );
    }

    // Sort orders by date (newest first)
    orders.sort((a, b) => new Date(b.date) - new Date(a.date));

    recentOrdersTable.innerHTML = orders.map(order => `
        <tr>
            <td>${order.orderId}</td>
            <td>${order.customerName}</td>
            <td>${order.items.length} items</td>
            <td>₹${order.total}</td>
            <td>
                <select class="status-select" onchange="updateOrderStatus('${order.orderId}', this.value)">
                    <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Processing" ${order.status === 'Processing' ? 'selected' : ''}>Processing</option>
                    <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
            <td>
                <button onclick="viewOrderDetails('${order.orderId}')" class="btn-view">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Update Order Status
function updateOrderStatus(orderId, newStatus) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const orderIndex = orders.findIndex(order => order.orderId === orderId);
    
    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        localStorage.setItem('orders', JSON.stringify(orders));
        loadDashboardData();
        showNotification(`Order ${orderId} status updated to ${newStatus}`, 'success');
    }
}

// View Order Details
function viewOrderDetails(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const order = orders.find(order => order.orderId === orderId);
    
    if (order) {
        // Create modal content
        const modalContent = `
            <div class="order-details">
                <h3>Order Details - ${order.orderId}</h3>
                <p><strong>Customer:</strong> ${order.customerName}</p>
                <p><strong>Email:</strong> ${order.customerEmail}</p>
                <p><strong>Date:</strong> ${new Date(order.date).toLocaleString()}</p>
                <p><strong>Status:</strong> ${order.status}</p>
                <h4>Items:</h4>
                <ul>
                    ${order.items.map(item => `
                        <li>${item.name} - ₹${item.price}</li>
                    `).join('')}
                </ul>
                <p><strong>Total:</strong> ₹${order.total}</p>
            </div>
        `;
        
        // Show modal (implement your modal logic here)
        showModal(modalContent);
    }
}

// Load Orders
function loadOrders() {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const orderList = document.getElementById('orderList');
    
    orderList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <h3>${order.orderId}</h3>
                <span class="order-date">${new Date(order.date).toLocaleDateString()}</span>
            </div>
            <div class="order-details">
                <p><strong>Customer:</strong> ${order.customerName}</p>
                <p><strong>Email:</strong> ${order.customerEmail}</p>
                <p><strong>Items:</strong> ${order.items.length}</p>
                <p><strong>Total:</strong> ₹${order.total}</p>
            </div>
            <div class="order-footer">
                <select class="status-select" onchange="updateOrderStatus('${order.orderId}', this.value)">
                    <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Processing" ${order.status === 'Processing' ? 'selected' : ''}>Processing</option>
                    <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
                <button onclick="viewOrderDetails('${order.orderId}')" class="btn-view">
                    <i class="fas fa-eye"></i> View Details
                </button>
            </div>
        </div>
    `).join('');
}

// Load Products
function loadProducts() {
    // Get products from localStorage or use default products
    const products = JSON.parse(localStorage.getItem('products')) || defaultProducts;
    const productList = document.querySelector('.product-list');
    
    productList.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>₹${product.price}</p>
            <span class="stock ${product.inStock ? 'in-stock' : 'out-of-stock'}">
                ${product.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
            <div class="product-actions">
                <button onclick="editProduct(${product.id})" class="btn-edit">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button onclick="deleteProduct(${product.id})" class="btn-delete">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Load Customers
function loadCustomers() {
    const customerList = document.getElementById('customerList');
    if (!customerList) return;

    // Get all registered users
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const orders = JSON.parse(localStorage.getItem('orders')) || [];

    // Create a map of user orders
    const userOrders = orders.reduce((acc, order) => {
        if (!acc[order.email]) {
            acc[order.email] = [];
        }
        acc[order.email].push(order);
        return acc;
    }, {});

    if (users.length === 0) {
        customerList.innerHTML = '<p class="no-customers">No registered users found</p>';
        return;
    }

    customerList.innerHTML = users.map(user => {
        const userOrderCount = userOrders[user.email]?.length || 0;
        const totalSpent = userOrders[user.email]?.reduce((sum, order) => sum + order.total, 0) || 0;

        return `
            <div class="customer-card">
                <div class="customer-info">
                    <h3>${user.name}</h3>
                    <p><i class="fas fa-envelope"></i> ${user.email}</p>
                    <p><i class="fas fa-shopping-bag"></i> Total Orders: ${userOrderCount}</p>
                    <p><i class="fas fa-rupee-sign"></i> Total Spent: ₹${totalSpent.toFixed(2)}</p>
                </div>
                <div class="customer-orders">
                    <h4>Recent Orders</h4>
                    ${userOrders[user.email] ? 
                        userOrders[user.email].slice(0, 3).map(order => `
                            <div class="order-item">
                                <span>Order #${order.orderId}</span>
                                <span>₹${order.total.toFixed(2)}</span>
                                <span class="status-${order.status.toLowerCase()}">${order.status}</span>
                            </div>
                        `).join('') 
                        : '<p>No orders yet</p>'
                    }
                </div>
            </div>
        `;
    }).join('');
}

// Reset Demo Orders
resetDemoBtn.addEventListener('click', () => {
    localStorage.removeItem('orders');
    loadOrders();
    displayOrders();
    showNotification('Demo orders have been reset', 'success');
});

// Search Functionality
searchInput.addEventListener('input', () => {
    if (currentSection === 'dashboard') {
        loadRecentOrders();
    }
});

// Filter Functionality
orderStatusFilter.addEventListener('change', () => {
    if (currentSection === 'dashboard') {
        loadRecentOrders();
    } else if (currentSection === 'orders') {
        loadOrders();
    }
});

// Notification System
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Modal System
function showModal(content) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close">&times;</span>
            ${content}
        </div>
    `;

    document.body.appendChild(modal);

    const closeBtn = modal.querySelector('.close');
    closeBtn.onclick = () => modal.remove();

    window.onclick = (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    };
}

// Load Reports
function loadReports() {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    // Sales Overview Chart
    const salesCtx = document.getElementById('salesChart').getContext('2d');
    const salesData = getOrdersByDate(orders);
    new Chart(salesCtx, {
        type: 'line',
        data: {
            labels: salesData.dates,
            datasets: [{
                label: 'Sales',
                data: salesData.amounts,
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    // Popular Products Chart
    const productsCtx = document.getElementById('productsChart').getContext('2d');
    const productData = getPopularProducts(orders);
    new Chart(productsCtx, {
        type: 'bar',
        data: {
            labels: productData.names,
            datasets: [{
                label: 'Orders',
                data: productData.counts,
                backgroundColor: 'rgb(255, 99, 132)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    // Order Status Chart
    const statusCtx = document.getElementById('statusChart').getContext('2d');
    const statusData = getOrderStatusDistribution(orders);
    new Chart(statusCtx, {
        type: 'doughnut',
        data: {
            labels: statusData.statuses,
            datasets: [{
                data: statusData.counts,
                backgroundColor: [
                    '#fff3cd',
                    '#cce5ff',
                    '#d4edda',
                    '#f8d7da'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    // Customer Growth Chart
    const customerCtx = document.getElementById('customerChart').getContext('2d');
    const customerData = getCustomerGrowth(orders);
    new Chart(customerCtx, {
        type: 'line',
        data: {
            labels: customerData.dates,
            datasets: [{
                label: 'Customers',
                data: customerData.counts,
                borderColor: 'rgb(153, 102, 255)',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Chart Data Helper Functions
function getOrdersByDate(orders) {
    const dateMap = new Map();
    orders.forEach(order => {
        const date = new Date(order.date).toLocaleDateString();
        dateMap.set(date, (dateMap.get(date) || 0) + order.total);
    });
    return {
        dates: Array.from(dateMap.keys()),
        amounts: Array.from(dateMap.values())
    };
}

function getPopularProducts(orders) {
    const productMap = new Map();
    orders.forEach(order => {
        order.items.forEach(item => {
            productMap.set(item.name, (productMap.get(item.name) || 0) + 1);
        });
    });
    const sortedProducts = Array.from(productMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    return {
        names: sortedProducts.map(p => p[0]),
        counts: sortedProducts.map(p => p[1])
    };
}

function getOrderStatusDistribution(orders) {
    const statusMap = new Map();
    orders.forEach(order => {
        statusMap.set(order.status, (statusMap.get(order.status) || 0) + 1);
    });
    return {
        statuses: Array.from(statusMap.keys()),
        counts: Array.from(statusMap.values())
    };
}

function getCustomerGrowth(orders) {
    const dateMap = new Map();
    const customerSet = new Set();
    orders.sort((a, b) => new Date(a.date) - new Date(b.date))
        .forEach(order => {
            const date = new Date(order.date).toLocaleDateString();
            customerSet.add(order.customerEmail);
            dateMap.set(date, customerSet.size);
        });
    return {
        dates: Array.from(dateMap.keys()),
        counts: Array.from(dateMap.values())
    };
}

// Load Settings
function loadSettings() {
    // Load store settings from localStorage
    const storeSettings = JSON.parse(localStorage.getItem('storeSettings')) || {
        name: 'Sweet Rabdi',
        email: 'contact@sweetrabdi.com',
        phone: '+91 1234567890',
        address: '123 Sweet Street, Dessert Lane, City - 123456'
    };
    
    // Update form fields
    document.getElementById('storeName').value = storeSettings.name;
    document.getElementById('storeEmail').value = storeSettings.email;
    document.getElementById('storePhone').value = storeSettings.phone;
    document.getElementById('storeAddress').value = storeSettings.address;

    // Load notification settings
    const notificationSettings = JSON.parse(localStorage.getItem('notificationSettings')) || {
        email: true,
        orders: true,
        stock: true
    };
    
    document.getElementById('emailNotifications').checked = notificationSettings.email;
    document.getElementById('orderNotifications').checked = notificationSettings.orders;
    document.getElementById('stockNotifications').checked = notificationSettings.stock;

    // Load admin settings
    document.getElementById('adminEmail').value = 'admin@rabdi.com';
}

// Save Settings
document.getElementById('storeSettingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const storeSettings = {
        name: document.getElementById('storeName').value,
        email: document.getElementById('storeEmail').value,
        phone: document.getElementById('storePhone').value,
        address: document.getElementById('storeAddress').value
    };
    localStorage.setItem('storeSettings', JSON.stringify(storeSettings));
    showNotification('Store settings saved successfully', 'success');
});

document.getElementById('notificationSettingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const notificationSettings = {
        email: document.getElementById('emailNotifications').checked,
        orders: document.getElementById('orderNotifications').checked,
        stock: document.getElementById('stockNotifications').checked
    };
    localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings));
    showNotification('Notification settings saved successfully', 'success');
});
document.getElementById('adminSettingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (currentPassword !== 'admin123') {
        showNotification('Current password is incorrect', 'error');
        return;
    }

    if (newPassword !== confirmPassword) {
        showNotification('New passwords do not match', 'error');
        return;
    }

    if (newPassword.length < 6) {
        showNotification('Password must be at least 6 characters long', 'error');
        return;
    }

    // In a real application, you would hash the password and send it to a server
    showNotification('Password updated successfully', 'success');
    document.getElementById('adminSettingsForm').reset();
});

// Initialize the admin panel
document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
    displayOrders();
    initializeAdmin();
});
