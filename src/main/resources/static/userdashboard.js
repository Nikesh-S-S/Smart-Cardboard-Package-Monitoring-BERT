// userdashboard.js

// Check if user is logged in
function checkUserSession() {
    const userId = sessionStorage.getItem('userId');
    if (!userId) {
        window.location.href = 'LOGINS.html';
        return false;
    }
    return true;
}

// Get current user info
function getCurrentUser() {
    return {
        id: sessionStorage.getItem('userId'),
        name: sessionStorage.getItem('userName'),
        email: sessionStorage.getItem('userEmail')
    };
}

// Product data
const products = [
    {
        id: 1,
        name: "RSC - Regular Slotted Cartons",
        price: 250,
        image: "Images/1-image.webp",
        description: "Standard shipping boxes with flaps",
        minQuantity: 10
    },
    {
        id: 2,
        name: "Design-Style-Tray-boxes",
        price: 300,
        image: "Images/2-image.webp",
        description: "Stylish tray boxes for retail",
        minQuantity: 10
    },
    {
        id: 3,
        name: "Five Panel Folding",
        price: 280,
        image: "Images/3-image.webp",
        description: "Five panel folding cartons for secure packaging",
        minQuantity: 10
    },
    {
        id: 4,
        name: "HALF SLOTTED - TOP / BOTTOM FLAP",
        price: 220,
        image: "Images/4-image.webp",
        description: "Half slotted cartons with top and bottom flaps",
        minQuantity: 10
    },
    {
        id: 5,
        name: "Heavy duty boxes with wooden Palletized",
        price: 450,
        image: "Images/5-image.webp",
        description: "Heavy duty boxes with wooden palletized support",
        minQuantity: 10
    },
    {
        id: 6,
        name: "Layer Board",
        price: 180,
        image: "Images/6-image.webp",
        description: "Layer boards for stacking and protection",
        minQuantity: 10
    },
    {
        id: 7,
        name: "Master Carton Boxes with partition rooms",
        price: 350,
        image: "Images/7-image.webp",
        description: "Master cartons with partition rooms for organized storage",
        minQuantity: 10
    },
    {
        id: 8,
        name: "Master-Carton-Type-with-Top-Bottom-Cap",
        price: 320,
        image: "Images/8-image.webp",
        description: "Master cartons with top and bottom caps",
        minQuantity: 10
    },
    {
        id: 9,
        name: "Slit Scored Pad",
        price: 150,
        image: "Images/9-image.webp",
        description: "Slit scored pads for cushioning",
        minQuantity: 10
    },
    {
        id: 10,
        name: "Tube type Cartons",
        price: 280,
        image: "Images/10-image.webp",
        description: "Tube type cartons for cylindrical items",
        minQuantity: 10
    },
    {
        id: 11,
        name: "Duplex multi color - Laminated Cartons",
        price: 400,
        image: "Images/11-image.webp",
        description: "Premium laminated cartons with multi-color printing",
        minQuantity: 10
    },
    {
        id: 12,
        name: "PSC—Partial-Slotted-Cartons",
        price: 240,
        image: "Images/12-image.webp",
        description: "Partial slotted cartons for easy assembly",
        minQuantity: 10
    },
    {
        id: 13,
        name: "Bin Type Box",
        price: 290,
        image: "Images/13-image.webp",
        description: "Bin type boxes for storage and organization",
        minQuantity: 10
    },
    {
        id: 14,
        name: "FOC - Fully Overlap Cartons",
        price: 260,
        image: "Images/14-image.webp",
        description: "Fully overlap cartons for maximum protection",
        minQuantity: 10
    }
];

// Cart functionality
let cart = [];

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        const existingItem = cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        updateCartCount();
        showNotification('Product added to cart!');
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartCount();
    updateCartDisplay();
}

function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div>
                <h4>${item.name}</h4>
                <p>₹${item.price} x ${item.quantity}</p>
            </div>
            <button onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    updateCartSummary();
}

function updateCartSummary() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const tax = subtotal * 0.18;
    const shipping = 100;
    let discount = 0;
    
    // Apply 10% discount if total amount (subtotal + tax + shipping) is ₹5000 or above
    const totalBeforeDiscount = subtotal + tax + shipping;
    if (totalBeforeDiscount >= 5000) {
        discount = totalBeforeDiscount * 0.10;
    }
    
    const total = totalBeforeDiscount - discount;
    
    document.getElementById('cartSubtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('cartTax').textContent = `₹${tax.toFixed(2)}`;
    document.getElementById('cartShipping').textContent = `₹${shipping.toFixed(2)}`;
    
    // Add discount row if applicable
    let discountRow = document.getElementById('cartDiscount');
    if (discount > 0) {
        if (!discountRow) {
            discountRow = document.createElement('div');
            discountRow.id = 'cartDiscount';
            discountRow.className = 'summary-row discount';
            document.getElementById('cartTax').parentNode.insertBefore(discountRow, document.getElementById('cartTax').nextSibling);
        }
        discountRow.innerHTML = `
            <span>Discount (10%)</span>
            <span>-₹${discount.toFixed(2)}</span>
        `;
    } else if (discountRow) {
        discountRow.remove();
    }
    
    document.getElementById('cartTotal').textContent = `₹${total.toFixed(2)}`;
}

// Modal functionality
function toggleCart() {
    const cartModal = document.getElementById('cartModal');
    cartModal.classList.toggle('active');
    if (cartModal.classList.contains('active')) {
        updateCartDisplay();
    }
}

function showOrderForm() {
    const orderFormModal = document.getElementById('orderFormModal');
    orderFormModal.style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent scrolling when modal is open
}

function closeOrderForm() {
    const orderFormModal = document.getElementById('orderFormModal');
    orderFormModal.style.display = 'none';
    document.body.style.overflow = ''; // Restore scrolling
}

// Section navigation
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`a[href="#${sectionId}"]`).classList.add('active');

    // Load order history when history section is shown
    if (sectionId === 'history') {
        loadOrderHistory();
    }
}

// Quick action functions
function showReorder() {
    showSection('history');
    showNotification('Select an order to reorder from your history', 'info');
}

function showSupport() {
    showNotification('Customer support coming soon!', 'info');
}

// Product display
function displayProducts() {
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <p class="price">₹${product.price}</p>
            <button onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
    `).join('');
}

// Search functionality
document.getElementById('productSearch').addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm)
    );
    
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <p class="price">₹${product.price}</p>
            <button onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
    `).join('');
});

// Add event listener for order form submission
document.getElementById('orderForm').addEventListener('submit', function(event) {
    event.preventDefault();
    
    // Get form values
    const address = document.getElementById('address').value;
    const state = document.getElementById('state').value;
    const pincode = document.getElementById('pincode').value;
    
    // Format cart items for backend
    const formattedItems = cart.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        pricePerUnit: item.price  // Changed to pricePerUnit to match the entity field name
    }));
    
    // Prepare order data
    const orderData = {
        items: formattedItems,
        address: address,
        state: state,
        pincode: pincode,
        total: parseFloat(document.getElementById('cartTotal').textContent.replace('₹', ''))
    };

    // Log the order data for debugging
    console.log('Submitting order data:', orderData);
    
    // Send order to backend
    submitOrder(orderData);
});

// Backend communication
async function submitOrder(orderData) {
    try {
        const userId = parseInt(sessionStorage.getItem('userId'));
        orderData.userId = userId;
        
        console.log('Submitting order data:', orderData);
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        if (!response.ok) {
            throw new Error('Failed to place order');
        }

        const result = await response.json();
        
        // Show success notification
        showNotification('Order placed successfully! 🎉', 'success');
        
        // Clear cart and close modals
            cart = [];
            updateCartCount();
            closeOrderForm();
            toggleCart();
        
        // Refresh active orders
            loadActiveOrders();
        
        return result;
    } catch (error) {
        console.error('Error submitting order:', error);
        showNotification('Failed to place order. Please try again.', 'error');
        throw error;
    }
}

async function loadActiveOrders() {
    try {
        const userId = sessionStorage.getItem('userId');
        const response = await fetch(`/api/orders/active?userId=${userId}`);
        const orders = await response.json();

        const activeOrdersList = document.getElementById('activeOrdersList');
        activeOrdersList.innerHTML = orders.map(order => `
            <div class="order-card">
                <h4>Order #${order.id}</h4>
                <p>Status: ${order.status || 'Pending'}</p>
                <p>Estimated Delivery: ${order.estimatedDeliveryDate ? new Date(order.estimatedDeliveryDate).toLocaleDateString() : 'Not set'}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Failed to load active orders:', error);
    }
}

async function loadOrderHistory() {
    try {
        const userId = sessionStorage.getItem('userId');
        const response = await fetch(`/api/orders/history?userId=${userId}`);
        const orders = await response.json();
        
        const orderHistory = document.getElementById('orderHistory');
        orderHistory.innerHTML = orders.map(order => `            <div class="order-history-card">
                <div class="order-header">
                    <h3>Order #${order.id}</h3>
                    <span class="order-date">${new Date(order.orderDate).toLocaleDateString()}</span>
                </div>
                <div class="order-details">
                    <div class="order-status ${(order.status || 'pending').toLowerCase()}">
                        <i class="fas ${getStatusIcon(order.status || 'pending')}"></i>
                        ${order.status || 'Pending'}
                    </div>
                    <div class="order-amount">
                        <i class="fas fa-rupee-sign"></i>
                        ${(order.totalAmount || 0).toFixed(2)}
                    </div>
                </div>
                <div class="order-items">
                    ${(order.items || []).map(item => `
                        <div class="order-item">
                            <span class="item-name">${item.product?.name || 'Unknown Product'}</span>
                            <span class="item-quantity">x${item.quantity || 0}</span>
                            <span class="item-price">₹${(item.pricePerUnit || 0).toFixed(2)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-address">
                    <i class="fas fa-map-marker-alt"></i>
                    ${order.address || 'N/A'}, ${order.state || 'N/A'} - ${order.pincode || 'N/A'}
                </div>
                <div class="order-actions">
                    <button class="reorder-btn" onclick="reorder(${order.id})">
                        <i class="fas fa-redo"></i> Reorder
                    </button>
                </div>
            </div>
        `).join('');

        // Add animation to cards
        const cards = orderHistory.querySelectorAll('.order-history-card');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.style.transition = 'all 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    } catch (error) {
        console.error('Failed to load order history:', error);
        showNotification('Failed to load order history', 'error');
    }
}

async function reorder(orderId) {
    try {
        const response = await fetch(`/api/orders/${orderId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch order details');
        }
        const order = await response.json();
        
        // Clear current cart
        cart = [];
        
        // Check if order and items exist
        if (!order || !order.items || !Array.isArray(order.items)) {
            throw new Error('Invalid order data structure');
        }
        
        // Add items from the order to cart
        order.items.forEach(item => {
            if (!item.product || !item.quantity || !item.pricePerUnit) {
                console.warn('Skipping invalid order item:', item);
                return;
            }
            
            cart.push({
                id: item.product.id,
                name: item.product.name,
                price: item.pricePerUnit,
                quantity: item.quantity,
                image: item.product.image || 'images/default-product.jpg'
            });
        });
        
        // Check if any items were added to cart
        if (cart.length === 0) {
            throw new Error('No valid items found in order');
        }
        
        // Update cart display
        updateCartCount();
        updateCartDisplay();
        
        // Show success notification
        showNotification('Items added to cart!', 'success');
        
        // Switch to orders section
        showSection('orders');
        
        // Open cart modal
        toggleCart();
    } catch (error) {
        console.error('Failed to reorder:', error);
        showNotification(error.message || 'Failed to reorder. Please try again.', 'error');
    }
}

function getStatusIcon(status) {
    switch (status.toLowerCase()) {
        case 'pending':
            return 'fa-clock';
        case 'processing':
            return 'fa-cog';
        case 'shipped':
            return 'fa-truck';
        case 'delivered':
            return 'fa-check-circle';
        case 'cancelled':
            return 'fa-times-circle';
        default:
            return 'fa-info-circle';
    }
}

// Utility functions
function showNotification(message, type = 'success') {
    // Remove any existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create new notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add to document
    document.body.appendChild(notification);

    // Show notification
    setTimeout(() => notification.classList.add('show'), 100);

    // Remove notification after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Logout function
function logout() {
    // Clear all session data
    sessionStorage.clear();
    
    // Show success notification
    showNotification('Logged out successfully', 'success');
    
    // Redirect to login page after a short delay
    setTimeout(() => {
        window.location.href = 'LOGINS.html';
    }, 1000);
}

// ML Features Functions
const ML_API_BASE = 'http://localhost:8081/api/ml';

async function loadRecommendations() {
    const resultBox = document.getElementById('userRecommendations');
    resultBox.innerHTML = '<p style="text-align: center; color: #667eea;"><i class="fas fa-spinner fa-spin"></i> Loading recommendations...</p>';
    
    try {
        const user = getCurrentUser();
        const userId = user ? user.id : 1;
        
        const response = await fetch(`${ML_API_BASE}/recommendations/hybrid`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId, top_n: 5 })
        });
        
        const data = await response.json();
        if (response.ok && data.recommendations) {
            let html = '<div style="margin-top: 15px;">';
            html += '<h4 style="color: #6c5ce7; margin-bottom: 15px;">Recommended Products for You:</h4>';
            data.recommendations.forEach((rec, index) => {
                html += `
                    <div style="background: white; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #6c5ce7; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <strong>#${index + 1}</strong> Product ID: ${rec.product_id}
                            <br><small style="color: #666;">Similarity Score: ${(rec.score * 100).toFixed(1)}%</small>
                        </div>
                        <button onclick="addRecommendedToCart(${rec.product_id})" style="background: #6c5ce7; color: white; border: none; padding: 8px 16px; border-radius: 5px; cursor: pointer;">
                            <i class="fas fa-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                `;
            });
            html += '</div>';
            resultBox.innerHTML = html;
        } else {
            resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${data.error || 'Failed to load recommendations'}</p>`;
        }
    } catch (error) {
        resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${error.message}</p>`;
    }
}

async function predictUserPrice() {
    const resultBox = document.getElementById('userPriceResult');
    resultBox.innerHTML = '<p style="text-align: center; color: #667eea;"><i class="fas fa-spinner fa-spin"></i> Calculating price...</p>';
    
    try {
        const body = {
            category: document.getElementById('userPriceCategory').value,
            name_length: parseInt(document.getElementById('userNameLength').value),
            description_length: parseInt(document.getElementById('userDescLength').value),
            stock: parseInt(document.getElementById('userStock').value)
        };
        
        const response = await fetch(`${ML_API_BASE}/predict/price`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        
        const data = await response.json();
        if (response.ok && data.predicted_price) {
            resultBox.innerHTML = `
                <div style="text-align: center; padding: 20px; background: linear-gradient(135deg, #6c5ce7, #a8a4e6); color: white; border-radius: 10px; margin-top: 15px;">
                    <div style="font-size: 0.9em; opacity: 0.9;">Estimated Price</div>
                    <div style="font-size: 2.5em; font-weight: bold; margin: 10px 0;">₹${data.predicted_price.toFixed(2)}</div>
                    <div style="font-size: 0.9em; opacity: 0.9;">INR</div>
                </div>
            `;
        } else {
            resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${data.error || 'Failed to predict price'}</p>`;
        }
    } catch (error) {
        resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${error.message}</p>`;
    }
}

function addRecommendedToCart(productId) {
    // Add product to cart
    addToCart(productId, 1);
    showNotification('Product added to cart!', 'success');
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (!checkUserSession()) return;
    
    // Set user name in welcome message
    const user = getCurrentUser();
    document.getElementById('userName').textContent = user.name;
    
    // Initialize dashboard
    displayProducts();
    loadActiveOrders();
});



