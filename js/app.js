// Global state
let currentUser = null;
let isLoggedIn = false;
let cart = []; // Initialize cart array at the top level

// Initialize app state on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing app...');
    
    // Initialize auth functionality
    const loginBtn = document.querySelector('.login-btn');
    const signupBtn = document.querySelector('.signup-btn');
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const closeButtons = document.querySelectorAll('.close');
    const switchAuthLinks = document.querySelectorAll('.switch-auth');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const userDropdown = document.querySelector('.user-dropdown');
    const userNameBtn = document.querySelector('.user-name');

    // Initialize cart
    loadCart();

    // User dropdown toggle
    if (userNameBtn) {
        userNameBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            userDropdown.classList.toggle('active');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!userDropdown.contains(e.target)) {
                userDropdown.classList.remove('active');
            }
        });
    }

    // Product filtering
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');

            const category = this.getAttribute('data-category');
            
            const filteredProducts = category === 'all' 
                ? products 
                : products.filter(product => product.category === category);
            
            renderProducts(filteredProducts);
        });
    });

    // Add to cart functionality
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productId = parseInt(this.getAttribute('data-id'));
            addToCart(productId);
        });
    });

    // Test click handlers
    loginBtn?.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Login button clicked');
        loginModal.style.display = 'block';
    });

    signupBtn?.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Signup button clicked');
        signupModal.style.display = 'block';
    });

    // Close button click
    closeButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Close button clicked');
            loginModal.style.display = 'none';
            signupModal.style.display = 'none';
        });
    });

    // Switch between login and signup
    switchAuthLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Switch auth clicked');
            const targetModal = link.getAttribute('data-modal');
            if (targetModal === 'loginModal') {
                signupModal.style.display = 'none';
                loginModal.style.display = 'block';
            } else {
                loginModal.style.display = 'none';
                signupModal.style.display = 'block';
            }
        });
    });

    // Click outside modal to close
    window.addEventListener('click', function(event) {
        if (event.target === loginModal || event.target === signupModal) {
            console.log('Clicked outside modal');
            loginModal.style.display = 'none';
            signupModal.style.display = 'none';
        }
    });

    // Login form submit
    loginForm?.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('Login form submitted');
        login(e);
    });

    // Signup form submit
    signupForm?.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('Signup form submitted');
        signup(e);
    });

    // Load saved state
    loadSavedState();
});

// Product rendering
function renderProducts(products) {
    const productsContainer = document.querySelector('.products-grid');
    if (!productsContainer) return;

    productsContainer.innerHTML = products.map(product => `
        <div class="product-card" data-category="${product.category}">
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="price">₹${product.price.toFixed(2)}</p>
                <button onclick="addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})" class="add-to-cart-btn">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

// Cart functionality
// Removed duplicate declaration of cart

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
            updateCartCount();
        } catch (e) {
            cart = [];
            localStorage.removeItem('cart');
        }
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// Update cart count in the header
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = count;
    }
}

// Add item to cart
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    saveCart();
    showCartModal();
    showNotification('Added to cart successfully!', 'success');
}

// Remove item from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
    showNotification('Item removed from cart', 'success');
}

// Update item quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            renderCart();
        }
    }
}

// Show cart modal
function showCartModal() {
    const modal = document.getElementById('cartModal');
    if (modal) {
        modal.style.display = 'block';
        renderCart();
    }
}

// Hide cart modal
function hideCartModal() {
    const modal = document.getElementById('cartModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Render cart items
function renderCart() {
    const cartItems = document.querySelector('.cart-items');
    const cartTotal = document.querySelector('.cart-total');
    
    if (!cartItems || !cartTotal) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        cartTotal.textContent = 'Total: ₹0.00';
        return;
    }

    let total = 0;
    cartItems.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        return `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">₹${item.price.toFixed(2)} × ${item.quantity}</div>
                    <div class="cart-item-total">₹${itemTotal.toFixed(2)}</div>
                    <div class="cart-item-quantity">
                        <button onclick="updateQuantity(${item.id}, -1)" class="quantity-btn">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)" class="quantity-btn">+</button>
                        <button onclick="removeFromCart(${item.id})" class="remove-btn">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    cartTotal.textContent = `Total: ₹${total.toFixed(2)}`;
}

// Checkout function
function checkout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }
    
    // Here you would typically handle the checkout process
    // For now, we'll just clear the cart
    cart = [];
    saveCart();
    hideCartModal();
    showNotification('Order placed successfully!', 'success');
}

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    
    // Close modal when clicking outside
    window.onclick = function(event) {
        const modal = document.getElementById('cartModal');
        if (event.target === modal) {
            hideCartModal();
        }
    };
});

// User orders functionality
function showOrders() {
    if (!currentUser) {
        showNotification('Please log in to view your orders', 'error');
        document.getElementById('loginModal').style.display = 'block';
        return;
    }

    const orders = JSON.parse(localStorage.getItem(`orders_${currentUser.email}`) || '[]');
    const modal = document.getElementById('ordersModal');
    const ordersList = document.querySelector('.orders-list');

    if (!modal || !ordersList) return;

    if (!orders.length) {
        ordersList.innerHTML = '<div class="empty-orders">You have no orders yet</div>';
    } else {
        ordersList.innerHTML = orders.map((order, index) => `
            <div class="order-item">
                <div class="order-header">
                    <h4>Order #${index + 1}</h4>
                    <div class="order-date">${new Date(order.date).toLocaleDateString()}</div>
                </div>
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-product">
                            <img src="${item.image}" alt="${item.name}">
                            <div class="order-product-info">
                                <div class="order-product-name">${item.name}</div>
                                <div class="order-product-price">₹${item.price.toFixed(2)} × ${item.quantity}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="order-total">Total: ₹${order.total.toFixed(2)}</div>
            </div>
        `).join('');
    }

    modal.style.display = 'block';
}

function hideOrders() {
    const modal = document.getElementById('ordersModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Modal close handlers
document.addEventListener('DOMContentLoaded', () => {
    // Cart icon click handler
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.addEventListener('click', showCartModal);
    }

    // Orders button click handler
    const ordersBtn = document.querySelector('.user-orders-btn');
    if (ordersBtn) {
        ordersBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showOrders();
        });
    }

    // Close modals when clicking outside
    window.addEventListener('click', (event) => {
        const cartModal = document.getElementById('cartModal');
        const ordersModal = document.getElementById('ordersModal');
        
        if (event.target === cartModal) {
            cartModal.style.display = 'none';
        }
        if (event.target === ordersModal) {
            ordersModal.style.display = 'none';
        }
    });
});

// Products data
const products = [
    {
        id: 1,
        name: "Classic Rabdi",
        price: 149,
        category: "classic",
        image: "images/classic-rabdi.jpg"
    },
    {
        id: 2,
        name: "Kesar Rabdi",
        price: 199,
        category: "special",
        image: "images/kesar-rabdi.jpg"
    },
    {
        id: 3,
        name: "Malai Rabdi",
        price: 169,
        category: "classic",
        image: "images/malai-rabdi.jpg"
    },
    {
        id: 4,
        name: "Pista Rabdi",
        price: 189,
        category: "special",
        image: "images/pista-rabdi.jpg"
    },
    {
        id: 5,
        name: "Almond Rabdi",
        price: 189,
        category: "special",
        image: "images/almond-rabdi.jpg"
    },
    {
        id: 7,
        name: "Chocolate Rabdi",
        price: 199,
        category: "fusion",
        image: "images/chocolate-rabdi.jpg"
    },
    {
        id: 8,
        name: "Mango Rabdi",
        price: 219,
        category: "seasonal",
        image: "images/mango-rabdi.jpg"
    },
    {
        id: 9,
        name: "Thandai Rabdi",
        price: 209,
        category: "seasonal",
        image: "images/thandai-rabdi.jpg"
    },
    {
        id: 11,
        name: "Coconut Rabdi",
        price: 179,
        category: "fusion",
        image: "images/coconut-rabdi.jpg"
    },
    {
        id: 12,
        name: "Anjeer Rabdi",
        price: 229,
        category: "special",
        image: "images/anjeer-rabdi.jpg"
    }
];

// Auth functions
function login(event) {
    event.preventDefault();
    console.log('Processing login...');

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    // Validate inputs
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    // Get users from local storage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        currentUser = user;
        isLoggedIn = true;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        // Update UI
        document.querySelector('.auth-section').style.display = 'none';
        document.querySelector('.user-section').style.display = 'flex';
        document.querySelector('.user-name').textContent = user.name;
        
        // Load user's cart
        loadCart();
        
        // Close modal
        document.getElementById('loginModal').style.display = 'none';
        
        // Show success message
        showNotification(`Welcome back, ${user.name}!`, 'success');
    } else {
        showNotification('Invalid email or password', 'error');
    }
}

function signup(event) {
    event.preventDefault();
    console.log('Processing signup...');

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;

    // Validate inputs
    if (!name || !email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    if (password.length < 6) {
        showNotification('Password must be at least 6 characters long', 'error');
        return;
    }

    // Get existing users
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if email already exists
    if (users.some(user => user.email === email)) {
        showNotification('Email already registered', 'error');
        return;
    }

    // Create new user
    const newUser = { name, email, password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // Auto login
    currentUser = newUser;
    isLoggedIn = true;
    localStorage.setItem('currentUser', JSON.stringify(newUser));

    // Update UI
    document.querySelector('.auth-section').style.display = 'none';
    document.querySelector('.user-section').style.display = 'flex';
    document.querySelector('.user-name').textContent = newUser.name;

    // Initialize empty cart for new user
    cart = [];
    localStorage.setItem(`cart_${newUser.email}`, JSON.stringify(cart));
    updateCartCount();

    // Close modal
    document.getElementById('signupModal').style.display = 'none';

    // Show success message
    showNotification('Account created successfully!', 'success');
}

function logout() {
    console.log('Processing logout...');
    
    // Clear current user
    currentUser = null;
    isLoggedIn = false;
    localStorage.removeItem('currentUser');

    // Clear cart
    cart = [];
    updateCartCount();

    // Update UI
    document.querySelector('.auth-section').style.display = 'flex';
    document.querySelector('.user-section').style.display = 'none';
    document.querySelector('.user-name').textContent = '';
    document.querySelector('.user-dropdown').classList.remove('active');

    // Show message
    showNotification('Logged out successfully', 'success');
}

function loadSavedState() {
    console.log('Loading saved state...');
    
    // Load current user
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        isLoggedIn = true;
        
        // Update UI
        document.querySelector('.auth-section').style.display = 'none';
        document.querySelector('.user-section').style.display = 'flex';
        document.querySelector('.user-name').textContent = currentUser.name;

        // Load user's cart
        loadCart();
        
        // Close modal
        document.getElementById('loginModal').style.display = 'none';
        
        // Show success message
        showNotification(`Welcome back, ${currentUser.name}!`, 'success');
    }
}

// Utility functions
function showNotification(message, type = 'success') {
    console.log('Showing notification:', message, type);
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    // Add to document
    document.body.appendChild(notification);

    // Remove after delay
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Modal functionality
function showLoginModal() {
    if (loginModal) {
        loginModal.style.display = 'block';
    }
}

function hideLoginModal() {
    if (loginModal) {
        loginModal.style.display = 'none';
        loginForm.reset();
    }
}

function showSignupModal() {
    if (signupModal) {
        signupModal.style.display = 'block';
    }
}

function hideSignupModal() {
    if (signupModal) {
        signupModal.style.display = 'none';
        signupForm.reset();
    }
}

// Cart Modal functionality
function showCartModal() {
    const cartModal = document.getElementById('cartModal');
    if (cartModal) {
        cartModal.style.display = 'block';
        updateCartUI();
    }
}

function hideCartModal() {
    const cartModal = document.getElementById('cartModal');
    if (cartModal) {
        cartModal.style.display = 'none';
    }
}

// Checkout functionality
function proceedToCheckout() {
    if (!isLoggedIn) {
        showNotification('Please login to proceed', 'warning');
        showLoginModal();
        return;
    }

    if (cart.length === 0) {
        showNotification('Your cart is empty', 'warning');
        return;
    }

    // Load saved address if available
    const savedAddress = localStorage.getItem('savedAddress');
    if (savedAddress) {
        const address = JSON.parse(savedAddress);
        document.getElementById('fullName').value = address.fullName || '';
        document.getElementById('phone').value = address.phone || '';
        document.getElementById('streetAddress').value = address.streetAddress || '';
        document.getElementById('landmark').value = address.landmark || '';
        document.getElementById('city').value = address.city || '';
        document.getElementById('pincode').value = address.pincode || '';
        document.getElementById('state').value = address.state || '';
    }

    hideCartModal();
    showCheckoutModal();
}

function showCheckoutModal() {
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) {
        checkoutModal.style.display = 'block';
    }
}

function hideCheckoutModal() {
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) {
        checkoutModal.style.display = 'none';
        showCartModal();
    }
}

// Section Navigation
function toggleUserOrders() {
    const userOrdersSection = document.getElementById('userOrders');
    const homeSection = document.getElementById('home');
    const menuSection = document.getElementById('menu');
    const productsSection = document.getElementById('products');
    const contactSection = document.getElementById('contact');
    
    if (userOrdersSection.style.display === 'none' || !userOrdersSection.style.display) {
        // Hide main sections and show orders
        homeSection.style.display = 'none';
        menuSection.style.display = 'none';
        productsSection.style.display = 'none';
        contactSection.style.display = 'none';
        
        userOrdersSection.style.display = 'block';
        loadUserOrders(); // Refresh orders display
    } else {
        showHomePage(); // Show home page when closing orders
    }
}

function showHomePage() {
    // Hide orders section
    document.getElementById('userOrders').style.display = 'none';
    
    // Show home section and all its content
    document.getElementById('home').style.display = 'block';
    document.getElementById('menu').style.display = 'block';
    document.getElementById('products').style.display = 'block';
    document.getElementById('contact').style.display = 'block';
    
    // Scroll to top
    window.scrollTo(0, 0);
}

// Render products with filtering
function renderProducts(filterCategory = 'all') {
    const productGrid = document.getElementById('productGrid');
    const filteredProducts = filterCategory === 'all' 
        ? products 
        : products.filter(product => product.category.toLowerCase() === filterCategory.toLowerCase());

    if (productGrid) {
        productGrid.innerHTML = filteredProducts.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-footer">
                    <span class="price">₹${product.price}</span>
                    <button onclick="addToCart(${product.id})" class="add-to-cart">
                        Add to Cart
                    </button>
                </div>
            </div>
        `).join('');
    }
}

// Checkout Steps Functionality
function showCheckoutStep(stepId) {
    // Hide all sections
    document.querySelectorAll('.checkout-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const selectedSection = document.getElementById(stepId + 'Section');
    if (selectedSection) {
        selectedSection.classList.add('active');
    }
    
    // Update steps UI
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active', 'completed');
    });
    
    const steps = ['address', 'review', 'payment'];
    const currentIndex = steps.indexOf(stepId);
    
    steps.forEach((step, index) => {
        const stepElement = document.getElementById(step + 'Step');
        if (index < currentIndex) {
            stepElement.classList.add('completed');
        } else if (index === currentIndex) {
            stepElement.classList.add('active');
        }
    });
}

function proceedToReview(event) {
    event.preventDefault();

    const addressForm = document.getElementById('addressForm');
    const reviewAddressDetails = document.getElementById('reviewAddressDetails');
    const reviewOrderItems = document.getElementById('reviewOrderItems');

    // Update address review
    reviewAddressDetails.innerHTML = `
        <p><strong>${addressForm.fullName.value}</strong></p>
        <p>${addressForm.streetAddress.value}</p>
        ${addressForm.landmark.value ? `<p>Landmark: ${addressForm.landmark.value}</p>` : ''}
        <p>${addressForm.city.value}, ${addressForm.state.value} - ${addressForm.pincode.value}</p>
        <p>Phone: ${addressForm.phone.value}</p>
    `;

    // Update order items review
    reviewOrderItems.innerHTML = cart.map(item => `
        <div class="review-item">
            <div class="item-details">
                <span class="item-name">${item.name}</span>
                <span class="item-quantity">×${item.quantity}</span>
            </div>
            <span class="item-price">₹${item.price * item.quantity}</span>
        </div>
    `).join('');

    // Update order summary
    const itemsTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryCharge = 40;
    const totalAmount = itemsTotal + deliveryCharge;

    document.getElementById('reviewItemsTotal').textContent = `₹${itemsTotal}`;
    document.getElementById('reviewTotalAmount').textContent = `₹${totalAmount}`;
    document.getElementById('paymentTotalAmount').textContent = `₹${totalAmount}`;

    // Show review step
    showCheckoutStep('review');
}

function editAddress() {
    showCheckoutStep('address');
}

function proceedToPayment() {
    showCheckoutStep('payment');
}

function backToReview() {
    showCheckoutStep('review');
}

// Update placeOrder function to handle payment method
function placeOrder() {
    if (!isLoggedIn) {
        showNotification('Please login to place an order', 'error');
        showLoginModal();
        return;
    }

    const addressForm = document.getElementById('addressForm');
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
    
    if (!addressForm || !paymentMethod) {
        showNotification('Please fill in all required information', 'error');
        return;
    }

    const address = {
        fullName: addressForm.fullName.value,
        phone: addressForm.phone.value,
        streetAddress: addressForm.streetAddress.value,
        landmark: addressForm.landmark.value,
        city: addressForm.city.value,
        state: addressForm.state.value,
        pincode: addressForm.pincode.value
    };

    if (!address.fullName || !address.phone || !address.streetAddress || !address.city || !address.state || !address.pincode) {
        showNotification('Please fill in all required address fields', 'error');
        return;
    }

    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const orderId = `ORD${Date.now()}`;
    
    const newOrder = {
        orderId,
        customerName: currentUser.name,
        email: currentUser.email,
        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            price: item.price
        })),
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        deliveryAddress: address,
        paymentMethod: paymentMethod.value,
        status: 'Pending',
        date: new Date().toISOString()
    };

    orders.push(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Clear cart
    cart = [];
    localStorage.removeItem(`cart_${currentUser.email}`);
    updateCartUI();
    updateCartCount();

    hideCheckoutModal();
    showNotification('Order placed successfully!', 'success');
}

// Update order listing in admin panel
function updateOrdersTable() {
    const ordersTableBody = document.querySelector('#ordersTable tbody');
    if (!ordersTableBody) return;

    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    if (orders.length === 0) {
        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">No orders found</td>
            </tr>
        `;
        return;
    }

    ordersTableBody.innerHTML = orders.map(order => `
        <tr>
            <td>${order.orderId}</td>
            <td>
                <div><strong>${order.customerName}</strong></div>
                <div class="text-muted">${order.email}</div>
            </td>
            <td>
                <div><strong>${order.deliveryAddress.fullName}</strong></div>
                <div>${order.deliveryAddress.streetAddress}</div>
                <div>${order.deliveryAddress.city}, ${order.deliveryAddress.state} - ${order.deliveryAddress.pincode}</div>
                <div>Phone: ${order.deliveryAddress.phone}</div>
            </td>
            <td>
                <div class="order-items-list">
                    ${order.items.map(item => `
                        <div class="order-item">
                            <span>${item.name}</span>
                            <span class="text-muted">×${item.quantity}</span>
                            <span>₹${item.price * item.quantity}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-total">
                    <div>Items Total: ₹${order.total}</div>
                    <div>Delivery: ₹40</div>
                    <div><strong>Total: ₹${order.total + 40}</strong></div>
                </div>
            </td>
            <td>${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</td>
            <td>
                <select class="status-select" onchange="updateOrderStatus('${order.orderId}', this.value)">
                    <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Confirmed" ${order.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                    <option value="Shipped" ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
            <td>${new Date(order.date).toLocaleString()}</td>
        </tr>
    `).join('');
}

// Load and display user orders
function loadUserOrders() {
    const userOrdersSection = document.getElementById('userOrders');
    const userOrdersList = document.getElementById('userOrdersList');
    
    if (!isLoggedIn || !currentUser) {
        userOrdersSection.style.display = 'none';
        return;
    }

    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const userOrders = orders.filter(order => order.email === currentUser.email);

    userOrdersSection.style.display = 'block';

    if (userOrders.length === 0) {
        userOrdersList.innerHTML = '<p class="no-orders">No orders found</p>';
        return;
    }

    userOrdersList.innerHTML = userOrders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div class="order-id">
                    <h3>Order #${order.orderId}</h3>
                    <span class="order-date">${new Date(order.date).toLocaleDateString()}</span>
                </div>
                <span class="order-status status-${order.status.toLowerCase()}">${order.status}</span>
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <span class="item-name">${item.name}</span>
                        <span class="item-quantity">×${item.quantity}</span>
                        <span class="item-price">₹${item.price * item.quantity}</span>
                    </div>
                `).join('')}
            </div>
            <div class="order-footer">
                <div class="delivery-address">
                    <h4>Delivery Address</h4>
                    <p>${order.deliveryAddress.fullName}</p>
                    <p>${order.deliveryAddress.streetAddress}</p>
                    ${order.deliveryAddress.landmark ? `<p>${order.deliveryAddress.landmark}</p>` : ''}
                    <p>${order.deliveryAddress.city}, ${order.deliveryAddress.state} - ${order.deliveryAddress.pincode}</p>
                    <p>Phone: ${order.deliveryAddress.phone}</p>
                </div>
                <div class="order-summary">
                    <div class="summary-row">
                        <span>Items Total:</span>
                        <span>₹${order.total}</span>
                    </div>
                    <div class="summary-row">
                        <span>Delivery:</span>
                        <span>₹40</span>
                    </div>
                    <div class="summary-row total">
                        <span>Total Amount:</span>
                        <span>₹${order.total + 40}</span>
                    </div>
                    <div class="payment-method">
                        <span>Payment Method:</span>
                        <span>${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Update auth UI to include orders section
function updateAuthUI() {
    const authSection = document.querySelector('.auth-section');
    const userSection = document.querySelector('.user-section');
    const userName = document.querySelector('.user-name');
    const userOrders = document.querySelector('.user-orders');

    if (isLoggedIn && currentUser) {
        authSection.style.display = 'none';
        userSection.style.display = 'flex';
        userName.textContent = currentUser.name;
        if (userOrders) {
            userOrders.style.display = 'block';
            loadUserOrders();
        }
    } else {
        authSection.style.display = 'flex';
        userSection.style.display = 'none';
        if (userOrders) {
            userOrders.style.display = 'none';
        }
    }
}

function showUserOrders() {
    const sections = document.querySelectorAll('section');
    sections.forEach(section => section.style.display = 'none');
    document.getElementById('userOrders').style.display = 'block';
}

// Admin Panel Order Management
function initializeAdminPanel() {
    const resetBtn = document.getElementById('resetOrders');
    const ordersList = document.getElementById('ordersList');

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all orders? This cannot be undone.')) {
                // Clear orders from localStorage
                localStorage.removeItem('orders');
                
                // Clear orders array
                orders = [];
                
                // Clear orders display
                if (ordersList) {
                    ordersList.innerHTML = '';
                }

                showNotification('All orders have been reset', 'success');
            }
        });
    }
}

// Update order display function
function displayOrders() {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;

    // Get orders from localStorage
    const savedOrders = localStorage.getItem('orders');
    const orders = savedOrders ? JSON.parse(savedOrders) : [];

    if (orders.length === 0) {
        ordersList.innerHTML = '';
        return;
    }

    ordersList.innerHTML = orders.map(order => `
        <div class="order-item">
            <div class="order-header">
                <h3>Order #${order.orderId}</h3>
                <span class="order-date">${new Date(order.date).toLocaleString()}</span>
            </div>
            <div class="order-details">
                <div class="customer-info">
                    <p><strong>Customer:</strong> ${order.customerName}</p>
                    <p><strong>Email:</strong> ${order.email}</p>
                </div>
                <div class="order-items">
                    <h4>Items:</h4>
                    <ul>
                        ${order.items.map(item => `
                            <li>
                                ${item.name} x ${item.quantity} - ₹${item.price * item.quantity}
                            </li>
                        `).join('')}
                    </ul>
                </div>
                <div class="order-total">
                    <strong>Total:</strong> ₹${order.total}
                </div>
            </div>
        </div>
    `).join('');
}

// Initialize admin panel when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.admin-panel')) {
        initializeAdminPanel();
        displayOrders();
    }
});

// Add notification styles
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: var(--primary-color);
        color: white;
        padding: 1rem 2rem;
        border-radius: 5px;
        animation: slideIn 0.3s ease;
    }

    .notification.success {
        background: var(--success-color);
    }

    .notification.warning {
        background: var(--warning-color);
    }

    .notification.error {
        background: var(--error-color);
    }

    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;

document.head.appendChild(notificationStyles);

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
});
