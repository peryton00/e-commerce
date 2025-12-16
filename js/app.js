// ===================================
// Global Variables and State
// ===================================
let allProducts = [];
let filteredProducts = [];
let cart = [];
let currentProduct = null;

// ===================================
// DOM Elements
// ===================================
const loader = document.getElementById('loader');
const productsGrid = document.getElementById('productsGrid');
const noProducts = document.getElementById('noProducts');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');
const cartBtn = document.getElementById('cartBtn');
const cartCount = document.getElementById('cartCount');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

// Product Modal Elements
const productModal = document.getElementById('productModal');
const closeModal = document.getElementById('closeModal');
const modalImage = document.getElementById('modalImage');
const modalTitle = document.getElementById('modalTitle');
const modalPrice = document.getElementById('modalPrice');
const modalCategory = document.getElementById('modalCategory');
const modalDescription = document.getElementById('modalDescription');
const modalQuantity = document.getElementById('modalQuantity');
const decreaseQty = document.getElementById('decreaseQty');
const increaseQty = document.getElementById('increaseQty');
const modalAddToCart = document.getElementById('modalAddToCart');

// Cart Modal Elements
const cartModal = document.getElementById('cartModal');
const closeCartModal = document.getElementById('closeCartModal');
const cartBody = document.getElementById('cartBody');
const cartEmpty = document.getElementById('cartEmpty');
const cartFooter = document.getElementById('cartFooter');
const cartTotal = document.getElementById('cartTotal');

// ===================================
// Initialize Application
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    loadCart();
    initializeEventListeners();
    updateCartCount();
});

// ===================================
// Load Products from JSON
// ===================================
async function loadProducts() {
    try {
        showLoader();
        const response = await fetch('products.json');
        
        if (!response.ok) {
            throw new Error('Failed to load products');
        }
        
        allProducts = await response.json();
        filteredProducts = [...allProducts];
        displayProducts(filteredProducts);
        hideLoader();
    } catch (error) {
        console.error('Error loading products:', error);
        hideLoader();
        showNoProducts('Error loading products. Please refresh the page.');
    }
}

// ===================================
// Display Products in Grid
// ===================================
function displayProducts(products) {
    productsGrid.innerHTML = '';
    
    if (products.length === 0) {
        showNoProducts();
        return;
    }
    
    hideNoProducts();
    
    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// ===================================
// Create Product Card Element
// ===================================
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <span class="product-badge">${product.category}</span>
        </div>
        <div class="product-info">
            <p class="product-category">${product.category}</p>
            <h3 class="product-name">${product.name}</h3>
            <p class="product-price">₹${product.price}</p>
            <div class="product-actions">
                <button class="quick-view-btn" onclick="openProductModal(${product.id})">
                    <i class="fas fa-eye"></i> Quick View
                </button>
                <button class="add-cart-btn" onclick="addToCart(${product.id})">
                    <i class="fas fa-cart-plus"></i> Add
                </button>
            </div>
        </div>
    `;
    return card;
}

// ===================================
// Product Modal Functions
// ===================================
function openProductModal(productId) {
    const product = allProducts.find(p => p.id === productId);
    
    if (!product) {
        alert('Product not found!');
        return;
    }
    
    currentProduct = product;
    modalImage.src = product.image;
    modalTitle.textContent = product.name;
    modalPrice.textContent = product.price;
    modalCategory.textContent = product.category;
    modalDescription.textContent = product.description;
    modalQuantity.value = 1;
    
    productModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeProductModal() {
    productModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    currentProduct = null;
}

// ===================================
// Cart Functions
// ===================================
function addToCart(productId, quantity = 1) {
    const product = allProducts.find(p => p.id === productId);
    
    if (!product) {
        alert('Product not found!');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            ...product,
            quantity: quantity
        });
    }
    
    saveCart();
    updateCartCount();
    showNotification('Product added to cart!');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    displayCart();
}

function updateCartQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        saveCart();
        displayCart();
    }
}

function saveCart() {
    localStorage.setItem('styleHubCart', JSON.stringify(cart));
}

function loadCart() {
    const savedCart = localStorage.getItem('styleHubCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function calculateTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

// ===================================
// Display Cart Modal
// ===================================
function openCartModal() {
    displayCart();
    cartModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

function displayCart() {
    if (cart.length === 0) {
        cartBody.style.display = 'none';
        cartFooter.style.display = 'none';
        cartEmpty.style.display = 'block';
        return;
    }
    
    cartBody.style.display = 'block';
    cartFooter.style.display = 'block';
    cartEmpty.style.display = 'none';
    
    cartBody.innerHTML = '';
    
    cart.forEach(item => {
        const cartItem = createCartItem(item);
        cartBody.appendChild(cartItem);
    });
    
    cartTotal.textContent = calculateTotal();
}

function createCartItem(item) {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
        <img src="${item.image}" alt="${item.name}" class="cart-item-image">
        <div class="cart-item-details">
            <h4 class="cart-item-name">${item.name}</h4>
            <p class="cart-item-price">₹${item.price}</p>
            <div class="cart-item-quantity">
                <button class="cart-qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">-</button>
                <span>${item.quantity}</span>
                <button class="cart-qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
            </div>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
            <i class="fas fa-trash"></i>
        </button>
    `;
    return div;
}

// ===================================
// Search Functionality
// ===================================
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    filteredProducts = allProducts.filter(product => {
        return product.name.toLowerCase().includes(searchTerm) ||
               product.description.toLowerCase().includes(searchTerm) ||
               product.category.toLowerCase().includes(searchTerm);
    });
    
    displayProducts(filteredProducts);
}

// ===================================
// Filter by Category
// ===================================
function filterByCategory(category) {
    if (category === 'All') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => product.category === category);
    }
    
    displayProducts(filteredProducts);
    
    // Update active filter button
    filterButtons.forEach(btn => {
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// ===================================
// Event Listeners
// ===================================
function initializeEventListeners() {
    // Search functionality
    searchInput.addEventListener('input', handleSearch);
    
    // Filter buttons
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterByCategory(btn.dataset.category);
        });
    });
    
    // Cart button
    cartBtn.addEventListener('click', openCartModal);
    
    // Mobile menu toggle
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
    
    // Product modal controls
    closeModal.addEventListener('click', closeProductModal);
    
    decreaseQty.addEventListener('click', () => {
        const currentQty = parseInt(modalQuantity.value);
        if (currentQty > 1) {
            modalQuantity.value = currentQty - 1;
        }
    });
    
    increaseQty.addEventListener('click', () => {
        const currentQty = parseInt(modalQuantity.value);
        modalQuantity.value = currentQty + 1;
    });
    
    modalAddToCart.addEventListener('click', () => {
        if (currentProduct) {
            const quantity = parseInt(modalQuantity.value);
            addToCart(currentProduct.id, quantity);
            closeProductModal();
        }
    });
    
    // Cart modal controls
    closeCartModal.addEventListener('click', closeCart);
    
    // Close modals when clicking outside
    productModal.addEventListener('click', (e) => {
        if (e.target === productModal) {
            closeProductModal();
        }
    });
    
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) {
            closeCart();
        }
    });
    
    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                // Close mobile menu if open
                navMenu.classList.remove('active');
            }
        });
    });
    
    // Checkout button
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert('Your cart is empty!');
                return;
            }
            alert(`Total Amount: ₹${calculateTotal()}\n\nThank you for shopping with StyleHub!\nThis is a demo checkout.`);
        });
    }
}

// ===================================
// Utility Functions
// ===================================
function showLoader() {
    loader.classList.remove('hidden');
}

function hideLoader() {
    loader.classList.add('hidden');
}

function showNoProducts(message = null) {
    noProducts.style.display = 'block';
    productsGrid.style.display = 'none';
    if (message) {
        noProducts.querySelector('p').textContent = message;
    }
}

function hideNoProducts() {
    noProducts.style.display = 'none';
    productsGrid.style.display = 'grid';
}

function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #27ae60;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        font-weight: 600;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===================================
// Console Log for Developer Info
// ===================================
console.log('%c StyleHub E-Commerce Store ', 'background: #e74c3c; color: white; font-size: 20px; padding: 10px;');
console.log('%c Loaded successfully! ', 'background: #27ae60; color: white; font-size: 14px; padding: 5px;');
console.log('Total Products:', allProducts.length);
console.log('Cart Items:', cart.length);
