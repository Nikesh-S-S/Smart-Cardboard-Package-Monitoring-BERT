// Check if admin is logged in
function checkAdminSession() {
    const adminId = sessionStorage.getItem('adminId');
    if (!adminId) {
        window.location.href = 'LOGINS.html';
        return false;
    }
    return true;
}

// Section navigation
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    } else {
        console.error(`Section with id "${sectionId}" not found`);
        return;
    }
    
    // Update navigation links
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`a[href="#${sectionId}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }

    // Load section data
    switch(sectionId) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'users':
            loadUsers();
            break;
        case 'orders':
            loadOrders();
            break;
        case 'stock':
            loadStock();
            break;
        case 'ml-insights':
            // Load users for customer segmentation dropdown
            loadUsersForSegmentation();
            break;
    }
}

// Dashboard Data
async function loadDashboardData() {
    try {
        // Fetch dashboard statistics
        const response = await fetch('/api/admin/dashboard/stats');
        if (!response.ok) {
            throw new Error('Failed to fetch dashboard stats');
        }
        const stats = await response.json();
        
        // Update statistics
        document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
        document.getElementById('totalOrders').textContent = stats.totalOrders || 0;
        document.getElementById('totalProducts').textContent = stats.totalProducts || 0;
        document.getElementById('pendingOrders').textContent = stats.pendingOrders || 0;
        
        // Load recent orders
        const ordersResponse = await fetch('/api/admin/orders');
        if (!ordersResponse.ok) {
            throw new Error('Failed to fetch orders');
        }
        const orders = await ordersResponse.json();
        
        // Sort orders by date and get the most recent one
        const recentOrder = orders
            .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))[0];
        
        // Display recent order
        const recentOrdersContainer = document.getElementById('recentOrdersChart');
        if (recentOrder) {
            recentOrdersContainer.innerHTML = `
                <div class="recent-order-item">
                    <div class="order-info">
                        <h4>Order #${recentOrder.id}</h4>
                        <p>Amount: ₹${(recentOrder.totalAmount || 0).toFixed(2)}</p>
                        <p>Date: ${new Date(recentOrder.orderDate).toLocaleDateString()}</p>
                        <p>Status: <span class="status-badge ${recentOrder.status?.toLowerCase() || 'pending'}">${recentOrder.status || 'Pending'}</span></p>
                    </div>
                </div>
            `;
        } else {
            recentOrdersContainer.innerHTML = '<p class="no-data">No recent orders</p>';
        }
        
        // Load top product
        const productsResponse = await fetch('/api/admin/products');
        if (!productsResponse.ok) {
            throw new Error('Failed to fetch products');
        }
        const products = await productsResponse.json();
        
        // Get the first product as top product
        const topProduct = products[0];
        if (topProduct) {
            const topProductContainer = document.getElementById('topProductsChart');
            topProductContainer.innerHTML = `
                <div class="top-product-card">
                    <div class="product-image-large">
                        <img src="${topProduct.image || './Images/1-image.webp'}" alt="${topProduct.name}" onerror="this.src='./Images/1-image.webp'">
                    </div>
                    <div class="product-info">
                        <h4>${topProduct.name}</h4>
                        <p>Price: ₹${(topProduct.price || 0).toFixed(2)}</p>
                        <p>Stock: ${topProduct.stock || 0}</p>
                    </div>
                </div>
            `;
        }
        
        // Load recent activity
        await loadRecentActivity();
    } catch (error) {
        console.error('Failed to load dashboard data:', error);
        // Set default values
        document.getElementById('totalUsers').textContent = '0';
        document.getElementById('totalOrders').textContent = '0';
        document.getElementById('totalProducts').textContent = '0';
        document.getElementById('pendingOrders').textContent = '0';
    }
}

// Function to load recent activity
async function loadRecentActivity() {
    try {
        const response = await fetch('http://localhost:8081/api/activities/recent');
        if (!response.ok) {
            throw new Error('Failed to fetch recent activity');
        }
        const activities = await response.json();
        
        const activityList = document.getElementById('activityList');
        activityList.innerHTML = '';
        
        activities.forEach(activity => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            
            const timestamp = new Date(activity.timestamp).toLocaleString();
            activityItem.innerHTML = `
                <div class="activity-icon">
                    <i class="fas ${getActivityIcon(activity.activityType)}"></i>
                </div>
                <div class="activity-content">
                    <p class="activity-description">${activity.description}</p>
                    <p class="activity-details">${activity.details || ''}</p>
                    <p class="activity-time">${timestamp}</p>
                </div>
            `;
            
            activityList.appendChild(activityItem);
        });
    } catch (error) {
        console.error('Error loading recent activity:', error);
        const activityList = document.getElementById('activityList');
        activityList.innerHTML = '<div class="error-message">Failed to load recent activities. Please try again later.</div>';
    }
}

// Helper function to get appropriate icon for activity type
function getActivityIcon(activityType) {
    switch (activityType.toLowerCase()) {
        case 'order':
            return 'fa-shopping-cart';
        case 'user':
            return 'fa-user';
        case 'product':
            return 'fa-box';
        case 'stock':
            return 'fa-boxes';
        default:
            return 'fa-info-circle';
    }
}

// Users Management
async function loadUsers() {
    try {
        const response = await fetch('/api/admin/users');
        if (!response.ok) {
            throw new Error('Failed to fetch users');
        }
        const data = await response.json();
        const users = Array.isArray(data) ? data : [];
        
        const usersList = document.getElementById('usersList');
        if (users.length === 0) {
            usersList.innerHTML = '<p class="no-data">No users found</p>';
            return;
        }
        
        usersList.innerHTML = users.map(user => `
            <div class="user-card">
                <div class="user-info">
                    <h3>${user.name || 'N/A'}</h3>
                    <p>${user.email || 'N/A'}</p>
                    <p>Joined: ${new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
                <div class="user-stats">
                    <p>Orders: ${user.totalOrders || 0}</p>
                    <p>Active Orders: ${user.activeOrders || 0}</p>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Failed to load users:', error);
        document.getElementById('usersList').innerHTML = '<p class="no-data">Failed to load users</p>';
    }
}

// Orders Management
async function loadOrders() {
    try {
        const statusFilter = document.getElementById('orderStatusFilter').value;
        const response = await fetch(`/api/admin/orders?status=${statusFilter}`);
        if (!response.ok) {
            throw new Error('Failed to fetch orders');
        }
        const data = await response.json();
        const orders = Array.isArray(data) ? data : [];
        
        const ordersList = document.getElementById('ordersList');
        if (orders.length === 0) {
            ordersList.innerHTML = '<p class="no-data">No orders found</p>';
            return;
        }
        
        ordersList.innerHTML = orders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <h3>Order #${order.id}</h3>
                    <span class="order-date">${new Date(order.orderDate).toLocaleDateString()}</span>
                </div>
                <div class="order-info">
                    <p>Customer: ${order.user?.name || 'N/A'}</p>
                    <p>Total Amount: ₹${(order.totalAmount || 0).toFixed(2)}</p>
                    <p>Status: <span class="status-badge ${order.status?.toLowerCase() || 'pending'}">${order.status || 'Pending'}</span></p>
                </div>
                <div class="order-items">
                    ${Array.isArray(order.items) ? order.items.map(item => `
                        <div class="order-item">
                            <span>${item.product?.name || 'N/A'}</span>
                            <span>x${item.quantity || 0}</span>
                            <span>₹${(item.pricePerUnit || 0).toFixed(2)}</span>
                        </div>
                    `).join('') : '<p>No items</p>'}
                </div>
                <div class="order-actions">
                    <button onclick="updateOrderStatus(${order.id}, 'processing')" class="process-btn">
                        <i class="fas fa-cog"></i> Process
                    </button>
                    <button onclick="updateOrderStatus(${order.id}, 'shipped')" class="ship-btn">
                        <i class="fas fa-truck"></i> Ship
                    </button>
                    <button onclick="cancelOrder(${order.id})" class="cancel-btn">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Failed to load orders:', error);
        document.getElementById('ordersList').innerHTML = '<p class="no-data">Failed to load orders</p>';
    }
}

// Stock Management
async function loadStock() {
    try {
        const response = await fetch('/api/admin/products');
        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }
        const products = await response.json();
        
        // Load Products Grid
        const productsGrid = document.querySelector('.products-grid');
        if (!products.length) {
            productsGrid.innerHTML = '<p class="no-data">No products found</p>';
        } else {
            productsGrid.innerHTML = products.map((product, index) => {
                // Get the image number (1-12) based on product index
                const imageNumber = (index % 12) + 1;
                const defaultImage = `./Images/${imageNumber}-image.webp`;
                
                return `
                    <div class="product-card">
                        <div class="product-image">
                            <img src="${product.image || defaultImage}" alt="${product.name}" onerror="this.src='${defaultImage}'">
                        </div>
                        <div class="product-info">
                            <h3>${product.name}</h3>
                            <p class="product-price">₹${(product.price || 0).toFixed(2)}</p>
                            <p class="product-description">${product.description || 'No description available'}</p>
                        </div>
                    </div>
                `;
            }).join('');
        }
        
        // Load Stock Table
        const stockTableBody = document.getElementById('stockTableBody');
        if (!products.length) {
            stockTableBody.innerHTML = '<tr><td colspan="4" class="no-data">No products found</td></tr>';
            return;
        }
        
        stockTableBody.innerHTML = products.map(product => `
            <tr>
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td class="stock-count">${product.stock || 0}</td>
                <td class="stock-actions">
                    <button onclick="addStock(${product.id}, '${product.name}', ${product.stock || 0})" class="add-stock-btn">
                        <i class="fas fa-plus"></i> Add Stock
                    </button>
                    <button onclick="removeStock(${product.id}, '${product.name}', ${product.stock || 0})" class="remove-stock-btn">
                        <i class="fas fa-minus"></i> Remove Stock
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Failed to load stock:', error);
        document.querySelector('.products-grid').innerHTML = '<p class="no-data">Failed to load products</p>';
        document.getElementById('stockTableBody').innerHTML = 
            '<tr><td colspan="4" class="no-data">Failed to load stock</td></tr>';
    }
}

// Product Search Handler
document.getElementById('stockSearch').addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    
    // Search in products grid
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const productName = card.querySelector('h3').textContent.toLowerCase();
        card.style.display = productName.includes(searchTerm) ? '' : 'none';
    });
    
    // Search in stock table
    const rows = document.getElementById('stockTableBody').getElementsByTagName('tr');
    Array.from(rows).forEach(row => {
        const productName = row.getElementsByTagName('td')[1].textContent.toLowerCase();
        row.style.display = productName.includes(searchTerm) ? '' : 'none';
    });
});

// Add Stock Modal Functions
function showAddStockModal(productId, productName, currentStock) {
    const modal = document.getElementById('addStockModal');
    document.getElementById('stockProductName').value = productName;
    document.getElementById('currentStock').value = currentStock;
    document.getElementById('additionalStock').value = '';
    
    // Store product ID for form submission
    document.getElementById('addStockForm').dataset.productId = productId;
    
    modal.style.display = 'flex';
    document.getElementById('additionalStock').focus();
}

function closeAddStockModal() {
    document.getElementById('addStockModal').style.display = 'none';
}

// Add Stock Form Handler
document.getElementById('addStockForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const productId = this.dataset.productId;
    const additionalStock = parseInt(document.getElementById('additionalStock').value);
    const currentStock = parseInt(document.getElementById('currentStock').value);
    
    try {
        const response = await fetch(`/api/admin/products/${productId}/stock`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(currentStock + additionalStock)
        });

        if (!response.ok) {
            throw new Error('Failed to update stock');
        }

        showNotification('Stock updated successfully', 'success');
        closeAddStockModal();
        loadStock(); // Refresh the stock table
    } catch (error) {
        console.error('Failed to update stock:', error);
        showNotification('Failed to update stock', 'error');
    }
});

// Delete Product Handler
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/products/${productId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete product');
        }

        showNotification('Product deleted successfully', 'success');
        loadStock(); // Refresh the stock table
    } catch (error) {
        console.error('Failed to delete product:', error);
        showNotification('Failed to delete product', 'error');
    }
}

// Order Management Functions
async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`/api/admin/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: status })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to update order status');
        }

        showNotification('Order status updated successfully', 'success');
        loadOrders();
    } catch (error) {
        console.error('Failed to update order status:', error);
        showNotification(error.message || 'Failed to update order status', 'error');
    }
}

async function cancelOrder(orderId) {
    if (!confirm('Are you sure you want to cancel this order?')) {
        return;
    }

    try {
        const response = await fetch(`/api/admin/orders/${orderId}/cancel`, {
            method: 'PUT'
        });

        if (!response.ok) {
            throw new Error('Failed to cancel order');
        }

        showNotification('Order cancelled successfully', 'success');
        loadOrders();
    } catch (error) {
        console.error('Failed to cancel order:', error);
        showNotification('Failed to cancel order', 'error');
    }
}

// Stock Management Functions
function showAddProductModal() {
    document.getElementById('addProductModal').classList.add('active');
}

function closeAddProductModal() {
    document.getElementById('addProductModal').classList.remove('active');
}

async function addProduct(event) {
    event.preventDefault();
    
    const productData = {
        name: document.getElementById('productName').value,
        price: parseFloat(document.getElementById('productPrice').value),
        description: document.getElementById('productDescription').value,
        stock: parseInt(document.getElementById('productStock').value),
        image: document.getElementById('productImage').value
    };

    try {
        const response = await fetch('/api/admin/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });

        if (!response.ok) {
            throw new Error('Failed to add product');
        }

        showNotification('Product added successfully', 'success');
        closeAddProductModal();
        loadStock();
    } catch (error) {
        console.error('Failed to add product:', error);
        showNotification('Failed to add product', 'error');
    }
}

async function updateStock(productId) {
    const newStock = prompt('Enter new stock quantity:');
    if (newStock === null) return;

    try {
        const response = await fetch(`/api/admin/products/${productId}/stock`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ stock: parseInt(newStock) })
        });

        if (!response.ok) {
            throw new Error('Failed to update stock');
        }

        showNotification('Stock updated successfully', 'success');
        loadStock();
    } catch (error) {
        console.error('Failed to update stock:', error);
        showNotification('Failed to update stock', 'error');
    }
}

// Utility Functions
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    setTimeout(() => notification.classList.add('show'), 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function logout() {
    sessionStorage.clear();
    window.location.href = 'LOGINS.html';
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    if (!checkAdminSession()) return;
    
    // Initialize dashboard
    showSection('dashboard');
    
    // Add product form submission
    document.getElementById('addProductForm').addEventListener('submit', addProduct);
    
    // Order status filter change
    document.getElementById('orderStatusFilter').addEventListener('change', loadOrders);
    
    // Search functionality
    document.getElementById('userSearch').addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const userCards = document.querySelectorAll('.user-card');
        userCards.forEach(card => {
            const userName = card.querySelector('h3').textContent.toLowerCase();
            const userEmail = card.querySelector('p').textContent.toLowerCase();
            if (userName.includes(searchTerm) || userEmail.includes(searchTerm)) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    });
    
    document.getElementById('orderSearch').addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const orderCards = document.querySelectorAll('.order-card');
        orderCards.forEach(card => {
            const orderId = card.querySelector('h3').textContent.toLowerCase();
            const customerName = card.querySelector('.order-info p').textContent.toLowerCase();
            if (orderId.includes(searchTerm) || customerName.includes(searchTerm)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
});

// Add these new functions after the existing stock management functions
async function addStock(productId, productName, currentStock) {
    const additionalStock = prompt(`Enter amount to add to current stock (${currentStock}):`);
    
    if (additionalStock === null) return; // User cancelled
    
    const amount = parseInt(additionalStock);
    if (isNaN(amount) || amount <= 0) {
        showNotification('Please enter a valid positive number', 'error');
        return;
    }

    try {
        const response = await fetch(`/api/admin/products/${productId}/stock`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(currentStock + amount)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to add stock');
        }

        showNotification(`Successfully added ${amount} units to stock`, 'success');
        loadStock(); // Refresh the stock table
    } catch (error) {
        console.error('Failed to add stock:', error);
        showNotification(error.message || 'Failed to add stock', 'error');
    }
}

async function removeStock(productId, productName, currentStock) {
    const removeAmount = prompt(`Enter amount to remove from current stock (${currentStock}):`);
    
    if (removeAmount === null) return; // User cancelled
    
    const amount = parseInt(removeAmount);
    if (isNaN(amount) || amount <= 0) {
        showNotification('Please enter a valid positive number', 'error');
        return;
    }

    if (amount > currentStock) {
        showNotification('Cannot remove more than current stock', 'error');
        return;
    }

    try {
        const response = await fetch(`/api/admin/products/${productId}/stock`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(currentStock - amount)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to remove stock');
        }

        showNotification(`Successfully removed ${amount} units from stock`, 'success');
        loadStock(); // Refresh the stock table
    } catch (error) {
        console.error('Failed to remove stock:', error);
        showNotification(error.message || 'Failed to remove stock', 'error');
    }
}

// Add this new function for editing product image
async function editProductImage(productId) {
    const newImageUrl = prompt('Enter new image URL:');
    if (!newImageUrl) return;

    try {
        const response = await fetch(`/api/admin/products/${productId}/image`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ image: newImageUrl })
        });

        if (!response.ok) {
            throw new Error('Failed to update product image');
        }

        showNotification('Product image updated successfully', 'success');
        loadStock(); // Refresh the products display
    } catch (error) {
        console.error('Failed to update product image:', error);
        showNotification('Failed to update product image', 'error');
    }
}

// ML Features Functions
const ML_API_BASE = 'http://localhost:8081/api/ml';

// Load users for segmentation dropdown
async function loadUsersForSegmentation() {
    try {
        const response = await fetch('/api/admin/users');
        if (!response.ok) {
            throw new Error('Failed to fetch users');
        }
        const users = await response.json();
        const userSelect = document.getElementById('adminUserId');
        
        if (!userSelect) return;
        
        if (users.length === 0) {
            userSelect.innerHTML = '<option value="">No users found</option>';
            return;
        }
        
        // Clear existing options
        userSelect.innerHTML = '<option value="">-- Select a User --</option>';
        
        // Add users to dropdown
        users.forEach(user => {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = `${user.name} (ID: ${user.id}) - ${user.email}`;
            userSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load users for segmentation:', error);
        const userSelect = document.getElementById('adminUserId');
        if (userSelect) {
            userSelect.innerHTML = '<option value="">Error loading users</option>';
        }
    }
}

// Load user info when selected
function loadUserSegmentInfo() {
    const userId = document.getElementById('adminUserId').value;
    const resultBox = document.getElementById('adminSegmentResult');
    if (!resultBox) return;
    
    if (!userId) {
        resultBox.innerHTML = '<p style="color: #999; text-align: center; padding: 20px;">Select a user from the dropdown and click to analyze</p>';
        return;
    }
    
    // Show selected user info
    resultBox.innerHTML = `
        <p style="color: #667eea; text-align: center; padding: 10px;">
            <i class="fas fa-user"></i> User ID: ${userId} selected. Click "Analyze Customer" to see segmentation.
        </p>
    `;
}

async function segmentCustomer() {
    const resultBox = document.getElementById('adminSegmentResult');
    if (!resultBox) {
        console.error('adminSegmentResult element not found');
        return;
    }
    
    const userIdSelect = document.getElementById('adminUserId');
    if (!userIdSelect || !userIdSelect.value) {
        resultBox.innerHTML = '<p style="color: #ff7675; text-align: center; padding: 20px;">Please select a user from the dropdown first</p>';
        return;
    }
    
    const userId = parseInt(userIdSelect.value);
    if (!userId || isNaN(userId)) {
        resultBox.innerHTML = '<p style="color: #ff7675; text-align: center; padding: 20px;">Invalid user ID selected</p>';
        return;
    }
    
    resultBox.innerHTML = '<p style="text-align: center; color: #667eea;"><i class="fas fa-spinner fa-spin"></i> Analyzing customer...</p>';
    
    try {
        const response = await fetch(`${ML_API_BASE}/segment/customer`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId })
        });
        
        const data = await response.json();
        if (response.ok && data.segment) {
            // Handle "No Orders Yet" case
            if (data.segment === "No Orders Yet") {
                resultBox.innerHTML = `
                    <div style="margin-top: 15px;">
                        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #17a2b8; text-align: center;">
                            <h4 style="color: #17a2b8; margin-bottom: 10px;">
                                <i class="fas fa-info-circle"></i> No Orders Yet
                            </h4>
                            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 15px 0;">
                                <div style="color: #666; font-size: 0.9em; margin-bottom: 5px;">Total Orders</div>
                                <div style="font-size: 2.5em; font-weight: bold; color: #17a2b8;">0</div>
                                <small style="color: #666;">orders placed</small>
                            </div>
                            <p style="color: #666; margin-bottom: 15px;">
                                This customer hasn't placed any orders yet.
                            </p>
                            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 15px;">
                                <h5 style="color: #17a2b8; margin-bottom: 10px;">Recommendations:</h5>
                                <p style="color: #666; margin: 0;">${data.recommendations || 'Consider sending welcome offers or product recommendations to encourage their first purchase.'}</p>
                            </div>
                        </div>
                    </div>
                `;
                return;
            }
            
            const segmentClass = {
                'Champions': 'segment-champions',
                'Loyal Customers': 'segment-loyal',
                'At Risk': 'segment-at-risk',
                'New Customers': 'segment-new',
                'Regular Customers': 'segment-loyal'
            }[data.segment] || 'segment-champions';
            
            resultBox.innerHTML = `
                <div style="margin-top: 15px;">
                    <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #667eea;">
                        <h4 style="color: #667eea; margin-bottom: 10px;">Customer Segment</h4>
                        <span class="segment-badge ${segmentClass}" style="display: inline-block; padding: 8px 16px; border-radius: 20px; font-weight: bold; background: #ffd700; color: #333;">${data.segment}</span>
                    </div>
                    <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #28a745; text-align: center;">
                        <div style="color: #666; font-size: 0.9em; margin-bottom: 5px;">Total Orders</div>
                        <div style="font-size: 2.5em; font-weight: bold; color: #28a745;">${data.frequency || 0}</div>
                        <small style="color: #666;">orders placed</small>
                    </div>
                    ${data.recommendations ? `
                        <div style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #28a745;">
                            <h4 style="color: #28a745; margin-bottom: 10px;">Recommendations</h4>
                            <p style="color: #666;">${data.recommendations}</p>
                        </div>
                    ` : ''}
                </div>
            `;
        } else {
            // Check if it's a "no orders" case
            const errorMsg = (data.error || data.detail || '').toLowerCase();
            if (errorMsg.includes('no orders') || errorMsg.includes('not found')) {
                resultBox.innerHTML = `
                    <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #17a2b8; text-align: center;">
                        <h4 style="color: #17a2b8; margin-bottom: 10px;">
                            <i class="fas fa-info-circle"></i> No Orders Yet
                        </h4>
                        <p style="color: #666;">This customer hasn't placed any orders yet.</p>
                    </div>
                `;
            } else {
                resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${data.error || data.detail || 'Failed to segment customer'}</p>`;
            }
        }
    } catch (error) {
        console.error('Error segmenting customer:', error);
        // Check if error message indicates no orders
        const errorMsg = error.message ? error.message.toLowerCase() : '';
        if (errorMsg.includes('no orders') || errorMsg.includes('not found')) {
            resultBox.innerHTML = `
                <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #17a2b8; text-align: center;">
                    <h4 style="color: #17a2b8; margin-bottom: 10px;">
                        <i class="fas fa-info-circle"></i> No Orders Yet
                    </h4>
                    <p style="color: #666;">This customer hasn't placed any orders yet.</p>
                </div>
            `;
        } else {
            resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${error.message}</p>`;
        }
    }
}

async function predictSales() {
    const resultBox = document.getElementById('adminSalesResult');
    if (!resultBox) {
        console.error('adminSalesResult element not found');
        return;
    }
    resultBox.innerHTML = '<p style="text-align: center; color: #667eea;"><i class="fas fa-spinner fa-spin"></i> Predicting sales...</p>';
    
    try {
        const periods = parseInt(document.getElementById('adminSalesPeriods').value);
        const response = await fetch(`${ML_API_BASE}/predict/sales?periods=${periods}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });
        
        const data = await response.json();
        if (response.ok && data.forecast) {
            const totalSales = data.forecast.reduce((sum, item) => sum + (item.predicted_sales || 0), 0);
            const avgSales = totalSales / data.forecast.length;
            
            let html = '<div style="margin-top: 15px;">';
            if (data.note) {
                html += `<p style="color: #667eea; margin-bottom: 10px; font-style: italic;">${data.note}</p>`;
            }
            html += `
                <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #667eea;">
                    <h4 style="color: #667eea; margin-bottom: 15px;">Forecast Summary</h4>
                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
                        <div style="text-align: center;">
                            <div style="color: #666; font-size: 0.9em;">Total Forecast</div>
                            <div style="font-size: 1.5em; font-weight: bold; color: #28a745;">₹${totalSales.toFixed(2)}</div>
                        </div>
                        <div style="text-align: center;">
                            <div style="color: #666; font-size: 0.9em;">Average Daily</div>
                            <div style="font-size: 1.5em; font-weight: bold; color: #667eea;">₹${avgSales.toFixed(2)}</div>
                        </div>
                        <div style="text-align: center;">
                            <div style="color: #666; font-size: 0.9em;">Period</div>
                            <div style="font-size: 1.5em; font-weight: bold; color: #667eea;">${data.forecast.length}</div>
                            <small style="color: #666;">days</small>
                        </div>
                    </div>
                </div>
            `;
            
            const displayForecast = data.forecast.slice(0, 10);
            displayForecast.forEach(item => {
                const date = new Date(item.date);
                const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                html += `
                    <div style="background: white; padding: 12px; margin: 6px 0; border-radius: 5px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; border-left: 3px solid #667eea;">
                        <div style="color: #667eea; font-weight: 500;">${dateStr}</div>
                        <div style="color: #28a745; font-weight: bold;">₹${item.predicted_sales.toFixed(2)}</div>
                        <div style="color: #666; font-size: 0.9em;">Sales</div>
                    </div>
                `;
            });
            
            if (data.forecast.length > 10) {
                html += `<p style="text-align: center; color: #666; margin-top: 10px; font-size: 0.9em;">Showing first 10 of ${data.forecast.length} days</p>`;
            }
            html += '</div>';
            resultBox.innerHTML = html;
        } else {
            resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${data.error || 'Failed to predict sales'}</p>`;
        }
    } catch (error) {
        console.error('Error predicting sales:', error);
        resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${error.message}</p>`;
    }
}

async function forecastDemand() {
    const resultBox = document.getElementById('adminDemandResult');
    if (!resultBox) {
        console.error('adminDemandResult element not found');
        return;
    }
    resultBox.innerHTML = '<p style="text-align: center; color: #667eea;"><i class="fas fa-spinner fa-spin"></i> Forecasting demand...</p>';
    
    try {
        const productId = document.getElementById('adminDemandProductId').value;
        const periods = parseInt(document.getElementById('adminDemandPeriods').value);
        
        const body = { periods };
        if (productId) body.product_id = parseInt(productId);
        
        const response = await fetch(`${ML_API_BASE}/forecast/demand`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        
        const data = await response.json();
        if (response.ok && data.forecast) {
            let html = '<div style="margin-top: 15px;">';
            data.forecast.forEach(item => {
                const date = new Date(item.date);
                const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                html += `
                    <div style="background: white; padding: 12px; margin: 6px 0; border-radius: 5px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; border-left: 3px solid #667eea;">
                        <div style="color: #667eea; font-weight: 500;">${dateStr}</div>
                        <div style="color: #28a745; font-weight: bold;">${item.predicted_demand.toFixed(2)} units</div>
                        <div style="color: #666; font-size: 0.9em;">${item.lower_bound?.toFixed(2) || 'N/A'} - ${item.upper_bound?.toFixed(2) || 'N/A'}</div>
                    </div>
                `;
            });
            html += '</div>';
            resultBox.innerHTML = html;
        } else {
            resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${data.error || 'Failed to forecast demand'}</p>`;
        }
    } catch (error) {
        console.error('Error forecasting demand:', error);
        resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${error.message}</p>`;
    }
}

async function checkMLHealth() {
    const resultBox = document.getElementById('adminHealthResult');
    if (!resultBox) {
        console.error('adminHealthResult element not found');
        return;
    }
    resultBox.innerHTML = '<p style="text-align: center; color: #667eea;"><i class="fas fa-spinner fa-spin"></i> Checking health...</p>';
    
    try {
        const response = await fetch(`${ML_API_BASE}/health`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });
        
        const data = await response.json();
        if (response.ok) {
            const statusColor = data.status === 'healthy' ? '#28a745' : '#ffc107';
            let html = '<div style="margin-top: 15px;">';
            html += `
                <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid ${statusColor};">
                    <h4 style="color: #667eea; margin-bottom: 10px;">Service Status</h4>
                    <span style="background: ${statusColor}; color: white; padding: 8px 16px; border-radius: 20px; font-weight: bold;">
                        ${data.status.toUpperCase()}
                    </span>
                </div>
            `;
            
            if (data.models_status) {
                html += '<div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea;"><h4 style="color: #667eea; margin-bottom: 15px;">Models Status</h4>';
                const modelNames = {
                    'recommendation': 'Product Recommendations',
                    'price_predictor': 'Price Prediction',
                    'demand_forecaster': 'Demand Forecasting',
                    'customer_segmentation': 'Customer Segmentation',
                    'sales_predictor': 'Sales Prediction'
                };
                
                for (const [key, value] of Object.entries(data.models_status)) {
                    const status = value ? 'Loaded' : 'Not Loaded';
                    const color = value ? '#28a745' : '#dc3545';
                    html += `
                        <div style="margin: 8px 0; padding: 12px; background: #f8f9fa; border-radius: 5px; display: flex; justify-content: space-between; align-items: center;">
                            <strong>${modelNames[key] || key}:</strong>
                            <span style="color: ${color}; font-weight: bold;">${status}</span>
                        </div>
                    `;
                }
                html += '</div>';
            }
            html += '</div>';
            resultBox.innerHTML = html;
        } else {
            resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${data.error || 'Failed to check health'}</p>`;
        }
    } catch (error) {
        console.error('Error checking ML health:', error);
        resultBox.innerHTML = `<p style="color: #ff7675;">Error: ${error.message}</p>`;
    }
} 