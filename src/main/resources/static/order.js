// Product data
const products = [
    {
        id: 1,
        name: "RSC - Regular Slotted Cartons",
        description: "Standard cartons with four flaps for regular packaging needs",
        price: 1200,
        minQuantity: 10,
        category: "regular",
        image: "images/rsc.jpg"
    },
    {
        id: 2,
        name: "Design-Style-Tray-boxes",
        description: "Premium tray-style packaging solution with elegant design",
        price: 1800,
        minQuantity: 10,
        category: "design",
        image: "images/tray.jpg"
    },
    {
        id: 3,
        name: "Five Panel Folding",
        description: "Versatile folding cartons with five panels for secure packaging",
        price: 1550,
        minQuantity: 10,
        category: "design",
        image: "images/five-panel.jpg"
    },
    {
        id: 4,
        name: "HALF SLOTTED - TOP/BOTTOM FLAP",
        description: "Specialized cartons with top/bottom flaps for easy access",
        price: 1350,
        minQuantity: 10,
        category: "regular",
        image: "images/half-slotted.jpg"
    },
    {
        id: 5,
        name: "Heavy duty boxes with wooden Palletized",
        description: "Durable boxes with wooden pallet support for heavy items",
        price: 3500,
        minQuantity: 10,
        category: "heavy",
        image: "images/heavy-duty.jpg"
    },
    {
        id: 6,
        name: "Layer Board",
        description: "Divider sheets for product stacking and organization",
        price: 850,
        minQuantity: 10,
        category: "master",
        image: "images/layer-board.jpg"
    },
    {
        id: 7,
        name: "Master Carton Boxes with partition rooms",
        description: "Large cartons with internal partitions for organized storage",
        price: 2500,
        minQuantity: 10,
        category: "master",
        image: "images/master-partition.jpg"
    },
    {
        id: 8,
        name: "Master-Carton-Type-with-Top-Bottom-Cap",
        description: "Master cartons with protective top and bottom caps",
        price: 2800,
        minQuantity: 10,
        category: "master",
        image: "images/master-cap.jpg"
    },
    {
        id: 9,
        name: "Slit Scored Pad",
        description: "Protective pads with slit scoring for flexibility",
        price: 600,
        minQuantity: 10,
        category: "regular",
        image: "images/slit-pad.jpg"
    },
    {
        id: 10,
        name: "Tube type Cartons",
        description: "Cylindrical cartons for specialized packaging needs",
        price: 1100,
        minQuantity: 10,
        category: "design",
        image: "images/tube.jpg"
    },
    {
        id: 11,
        name: "Duplex multi color - Laminated Cartons",
        description: "Premium laminated cartons with multi-color printing",
        price: 2200,
        minQuantity: 10,
        category: "design",
        image: "images/duplex.jpg"
    },
    {
        id: 12,
        name: "PSC—Partial-Slotted-Cartons",
        description: "Partially slotted cartons for specific packaging requirements",
        price: 1400,
        minQuantity: 10,
        category: "regular",
        image: "images/psc.jpg"
    },
    {
        id: 13,
        name: "Bin Type Box",
        description: "Storage boxes with front loading access",
        price: 1600,
        minQuantity: 10,
        category: "heavy",
        image: "images/bin.jpg"
    },
    {
        id: 14,
        name: "FOC - Fully Overlap Cartons",
        description: "Cartons with fully overlapping flaps for extra strength",
        price: 1750,
        minQuantity: 10,
        category: "regular",
        image: "images/foc.jpg"
    }
];

// Cart state
let cart = [];
const TAX_RATE = 0.18;
const SHIPPING_FEE = 100;

// DOM Elements
const productsGrid = document.querySelector('.products-grid');
const cartModal = document.querySelector('.cart-modal');
const cartItems = document.querySelector('.cart-items');
const cartEmpty = document.querySelector('.cart-empty');
const cartCount = document.querySelector('.cart-count');
const cartSummary = document.querySelector('.cart-summary');
const subtotalElement = document.querySelector('.subtotal');
const taxElement = document.querySelector('.tax');
const totalElement = document.querySelector('.total-amount');
const confirmOrderBtn = document.querySelector('.confirm-order');
const searchInput = document.getElementById('productSearch');
const filterButtons = document.querySelectorAll('.filter-btn');

// Initialize page
function initializePage() {
    renderProducts(products);
    setupEventListeners();
}

// Render products
function renderProducts(productsToRender) {
    productsGrid.innerHTML = '';
    
    productsToRender.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='images/placeholder.jpg'">
            </div>
            <div class="product-details">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">₹${product.price.toLocaleString()}</div>
                <div class="product-actions">
                    <div class="quantity-control">
                        <button class="quantity-btn minus" data-id="${product.id}">-</button>
                        <input type="number" class="quantity-input" value="${product.minQuantity}" min="${product.minQuantity}" data-id="${product.id}">
                        <button class="quantity-btn plus" data-id="${product.id}">+</button>
                    </div>
                    <button class="add-to-cart" data-id="${product.id}">
                        Add to Cart
                    </button>
                </div>
            </div>
        `;
        
        productsGrid.appendChild(productCard);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Cart icon click
    document.querySelector('.cart-icon').addEventListener('click', toggleCart);
    
    // Close cart
    document.querySelector('.close-cart').addEventListener('click', toggleCart);
    
    // Search functionality
    searchInput.addEventListener('input', handleSearch);
    
    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', handleFilter);
    });
    
    // Add to cart buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart')) {
            const productId = parseInt(e.target.dataset.id);
            const quantityInput = e.target.parentElement.querySelector('.quantity-input');
            const quantity = parseInt(quantityInput.value);
            addToCart(productId, quantity);
        }
    });
    
    // Quantity buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('quantity-btn')) {
            const input = e.target.parentElement.querySelector('.quantity-input');
            const productId = parseInt(input.dataset.id);
            const product = products.find(p => p.id === productId);
            let value = parseInt(input.value);
            
            if (e.target.classList.contains('minus')) {
                value = Math.max(product.minQuantity, value - 1);
            } else {
                value = Math.min(100, value + 1);
            }
            
            input.value = value;
        }
    });
    
    // Confirm order
    confirmOrderBtn.addEventListener('click', handleOrderConfirmation);
}

// Toggle cart modal
function toggleCart() {
    cartModal.classList.toggle('active');
    updateCartDisplay();
}

// Add to cart
function addToCart(productId, quantity) {
    const product = products.find(p => p.id === productId);
    
    if (!product) return;
    
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            productId,
            quantity,
            name: product.name,
            price: product.price
        });
    }
    
    updateCartCount();
    showNotification(`Added ${quantity} ${product.name} to cart`);
}

// Update cart display
function updateCartDisplay() {
    if (cart.length === 0) {
        cartEmpty.style.display = 'block';
        cartItems.style.display = 'none';
        cartSummary.style.display = 'none';
        confirmOrderBtn.style.display = 'none';
        return;
    }
    
    cartEmpty.style.display = 'none';
    cartItems.style.display = 'block';
    cartSummary.style.display = 'block';
    confirmOrderBtn.style.display = 'block';
    
    // Render cart items
    cartItems.innerHTML = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <img src="images/${item.productId}.jpg" alt="${item.name}" onerror="this.src='images/placeholder.jpg'">
            </div>
            <div class="cart-item-details">
                <h4 class="cart-item-name">${item.name}</h4>
                <div class="cart-item-price">₹${item.price.toLocaleString()} × ${item.quantity}</div>
            </div>
            <div class="cart-item-total">₹${itemTotal.toLocaleString()}</div>
            <button class="remove-item" data-id="${item.productId}">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        cartItems.appendChild(cartItem);
    });
    
    // Update summary
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax + SHIPPING_FEE;
    
    subtotalElement.textContent = `₹${subtotal.toLocaleString()}`;
    taxElement.textContent = `₹${tax.toLocaleString()}`;
    totalElement.textContent = `₹${total.toLocaleString()}`;
}

// Update cart count
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Handle search
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm)
    );
    renderProducts(filteredProducts);
}

// Handle filter
function handleFilter(e) {
    const category = e.target.dataset.category;
    
    filterButtons.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    const filteredProducts = category === 'all' 
        ? products 
        : products.filter(product => product.category === category);
    
    renderProducts(filteredProducts);
}

// Handle order confirmation
function handleOrderConfirmation() {
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }
    
    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax + SHIPPING_FEE;
    
    // Create order object
    const order = {
        orderId: generateOrderId(),
        items: cart,
        subtotal,
        tax,
        shipping: SHIPPING_FEE,
        total,
        status: 'Pending',
        orderDate: new Date().toISOString(),
        estimatedDelivery: getEstimatedDeliveryDate()
    };
    
    // Save order to localStorage (temporary solution)
    saveOrder(order);
    
    // Clear cart
    cart = [];
    updateCartCount();
    toggleCart();
    
    // Show success message
    showNotification(`Order placed successfully! Order ID: ${order.orderId}`);
    
    // Redirect to tracking page
    setTimeout(() => {
        window.location.href = `userdashboard.html?order=${order.orderId}`;
    }, 2000);
}

// Generate order ID
function generateOrderId() {
    return 'LC' + Math.floor(100000 + Math.random() * 900000);
}

// Get estimated delivery date (5-7 business days)
function getEstimatedDeliveryDate() {
    const date = new Date();
    date.setDate(date.getDate() + 5 + Math.floor(Math.random() * 3));
    return date.toISOString();
}

// Save order
function saveOrder(order) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Initialize the page
initializePage(); 