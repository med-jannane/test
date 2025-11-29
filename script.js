// ============================================
// ÉCLAT BOUTIQUE - JavaScript
// ============================================

// ============================================
// Cart Management
// ============================================
class CartManager {
    constructor() {
        this.cart = this.loadCart();
        this.updateCartCount();
    }

    loadCart() {
        const cart = localStorage.getItem('eclatCart');
        return cart ? JSON.parse(cart) : [];
    }

    saveCart() {
        localStorage.setItem('eclatCart', JSON.stringify(this.cart));
        this.updateCartCount();
    }

    addToCart(productId, name, price, image, quantity = 1) {
        const existingItem = this.cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                id: productId,
                name: name,
                price: price,
                image: image,
                quantity: quantity
            });
        }
        
        this.saveCart();
        this.showToast('Produit ajouté au panier', 'success');
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.showToast('Produit retiré du panier', 'success');
    }

    updateQuantity(productId, quantity) {
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                item.quantity = quantity;
                this.saveCart();
            }
        }
    }

    getTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getItemCount() {
        return this.cart.reduce((count, item) => count + item.quantity, 0);
    }

    updateCartCount() {
        const countElements = document.querySelectorAll('.cart-count');
        const count = this.getItemCount();
        countElements.forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'flex' : 'none';
        });
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// ============================================
// Search Functionality
// ============================================
class SearchManager {
    constructor() {
        this.initSearch();
    }

    initSearch() {
        const searchBar = document.getElementById('search-bar');
        if (searchBar) {
            searchBar.addEventListener('input', (e) => {
                this.performSearch(e.target.value);
            });
        }
    }

    performSearch(query) {
        if (!query.trim()) {
            this.showAllProducts();
            return;
        }

        const products = document.querySelectorAll('.product-card');
        const searchTerm = query.toLowerCase();

        products.forEach(product => {
            const title = product.querySelector('h3')?.textContent.toLowerCase() || '';
            const category = product.dataset.category || '';
            
            if (title.includes(searchTerm) || category.includes(searchTerm)) {
                product.style.display = 'block';
                product.style.animation = 'fadeIn 0.3s ease-out';
            } else {
                product.style.display = 'none';
            }
        });

        this.updateProductCount();
    }

    showAllProducts() {
        const products = document.querySelectorAll('.product-card');
        products.forEach(product => {
            product.style.display = 'block';
        });
        this.updateProductCount();
    }

    updateProductCount() {
        const visibleProducts = document.querySelectorAll('.product-card[style*="block"], .product-card:not([style*="none"])');
        const countElement = document.querySelector('.products-count');
        if (countElement) {
            countElement.textContent = `${visibleProducts.length} produits`;
        }
    }
}

// ============================================
// Filter Management
// ============================================
class FilterManager {
    constructor() {
        this.activeFilters = {
            categories: [],
            prices: [],
            colors: []
        };
        this.initFilters();
    }

    initFilters() {
        // Category filters
        const categoryCheckboxes = document.querySelectorAll('.filter-group input[type="checkbox"]');
        categoryCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateFilters();
            });
        });

        // Color filters
        const colorOptions = document.querySelectorAll('.color-option');
        colorOptions.forEach(option => {
            option.addEventListener('click', () => {
                option.classList.toggle('selected');
                this.updateFilters();
            });
        });

        // Reset button
        const resetBtn = document.querySelector('.btn-filter-reset');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetFilters();
            });
        }

        // Sort select
        const sortSelect = document.querySelector('.sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortProducts(e.target.value);
            });
        }
    }

    updateFilters() {
        // Get active category filters
        this.activeFilters.categories = Array.from(
            document.querySelectorAll('.filter-group input[type="checkbox"]:checked')
        ).map(cb => cb.value);

        // Get active color filters
        this.activeFilters.colors = Array.from(
            document.querySelectorAll('.color-option.selected')
        ).map(co => co.dataset.color);

        this.applyFilters();
    }

    applyFilters() {
        const products = document.querySelectorAll('.product-card');
        let visibleCount = 0;

        products.forEach(product => {
            let shouldShow = true;

            // Category filter
            if (this.activeFilters.categories.length > 0) {
                const productCategory = product.dataset.category;
                if (!this.activeFilters.categories.includes(productCategory)) {
                    shouldShow = false;
                }
            }

            // Price filter
            if (this.activeFilters.prices.length > 0) {
                const productPrice = parseFloat(product.dataset.price);
                const priceMatch = this.activeFilters.prices.some(range => {
                    if (range === '0-100') return productPrice < 100;
                    if (range === '100-120') return productPrice >= 100 && productPrice <= 120;
                    if (range === '120-150') return productPrice >= 120 && productPrice <= 150;
                    if (range === '70') return productPrice === 70;
                    return false;
                });
                if (!priceMatch) shouldShow = false;
            }

            // Color filter
            if (this.activeFilters.colors.length > 0) {
                // This would need product color data attributes
                // For now, we'll skip this filter
            }

            if (shouldShow) {
                product.style.display = 'block';
                product.style.animation = 'fadeIn 0.3s ease-out';
                visibleCount++;
            } else {
                product.style.display = 'none';
            }
        });

        const countElement = document.querySelector('.products-count');
        if (countElement) {
            countElement.textContent = `${visibleCount} produits`;
        }
    }

    resetFilters() {
        document.querySelectorAll('.filter-group input[type="checkbox"]').forEach(cb => {
            cb.checked = false;
        });
        document.querySelectorAll('.color-option').forEach(co => {
            co.classList.remove('selected');
        });
        this.activeFilters = { categories: [], prices: [], colors: [] };
        this.applyFilters();
    }

    sortProducts(sortBy) {
        const productsGrid = document.querySelector('.products-grid');
        if (!productsGrid) return;

        const products = Array.from(productsGrid.querySelectorAll('.product-card'));
        
        products.sort((a, b) => {
            const priceA = parseFloat(a.dataset.price);
            const priceB = parseFloat(b.dataset.price);

            switch(sortBy) {
                case 'Prix croissant':
                    return priceA - priceB;
                case 'Prix décroissant':
                    return priceB - priceA;
                default:
                    return 0;
            }
        });

        products.forEach(product => productsGrid.appendChild(product));
    }
}

// ============================================
// Product Detail Management
// ============================================
class ProductDetailManager {
    constructor() {
        this.initProductDetail();
    }

    initProductDetail() {
        // Thumbnail switching
        const thumbnails = document.querySelectorAll('.thumbnail');
        const mainImage = document.getElementById('main-product-image');
        
        if (thumbnails.length && mainImage) {
            thumbnails.forEach(thumb => {
                thumb.addEventListener('click', () => {
                    mainImage.src = thumb.src.replace('100x100', '600x600');
                    thumbnails.forEach(t => t.classList.remove('active'));
                    thumb.classList.add('active');
                });
            });
        }

        // Quantity controls
        const qtyMinus = document.getElementById('qty-minus');
        const qtyPlus = document.getElementById('qty-plus');
        const quantityInput = document.getElementById('quantity');

        if (qtyMinus && qtyPlus && quantityInput) {
            qtyMinus.addEventListener('click', () => {
                let qty = parseInt(quantityInput.value) || 1;
                if (qty > 1) {
                    quantityInput.value = qty - 1;
                }
            });

            qtyPlus.addEventListener('click', () => {
                let qty = parseInt(quantityInput.value) || 1;
                if (qty < 10) {
                    quantityInput.value = qty + 1;
                }
            });
        }

        // Color selector
        const colorOptions = document.querySelectorAll('.color-selector .color-option');
        colorOptions.forEach(option => {
            option.addEventListener('click', () => {
                colorOptions.forEach(co => co.classList.remove('selected'));
                option.classList.add('selected');
            });
        });

        // Tabs
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabPanels = document.querySelectorAll('.tab-panel');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabName = button.dataset.tab;
                
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabPanels.forEach(panel => panel.classList.remove('active'));
                
                button.classList.add('active');
                document.getElementById(tabName).classList.add('active');
            });
        });
    }
}

// ============================================
// Cart Page Management
// ============================================
class CartPageManager {
    constructor(cartManager) {
        this.cartManager = cartManager;
        this.initCartPage();
    }

    initCartPage() {
        this.renderCart();
    }

    renderCart() {
        const cartItemsList = document.getElementById('cart-items-list');
        const cartEmpty = document.getElementById('cart-empty');
        const cartSummary = document.getElementById('cart-summary');
        const cart = this.cartManager.cart;

        if (cart.length === 0) {
            if (cartItemsList) cartItemsList.style.display = 'none';
            if (cartEmpty) cartEmpty.style.display = 'block';
            if (cartSummary) cartSummary.style.display = 'none';
            return;
        }

        if (cartEmpty) cartEmpty.style.display = 'none';
        if (cartItemsList) cartItemsList.style.display = 'block';
        if (cartSummary) cartSummary.style.display = 'block';

        if (cartItemsList) {
            cartItemsList.innerHTML = cart.map(item => `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-info">
                        <h3>${item.name}</h3>
                        <p>Couleur: Or Rose</p>
                        <p class="cart-item-price">${item.price} MAD</p>
                    </div>
                    <div class="cart-item-actions">
                        <div class="cart-item-qty">
                            <button onclick="cartPageManager.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="cartPageManager.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                        </div>
                        <button class="cart-item-remove" onclick="cartPageManager.removeItem(${item.id})">Retirer</button>
                    </div>
                </div>
            `).join('');
        }

        this.updateSummary();
    }

    updateQuantity(productId, newQuantity) {
        this.cartManager.updateQuantity(productId, newQuantity);
        this.renderCart();
    }

    removeItem(productId) {
        this.cartManager.removeFromCart(productId);
        this.renderCart();
    }

    updateSummary() {
        const subtotal = this.cartManager.getTotal();
        const shipping = subtotal >= 200 ? 0 : 20;
        const total = subtotal + shipping;

        const subtotalEl = document.getElementById('subtotal');
        const shippingEl = document.getElementById('shipping');
        const totalEl = document.getElementById('total');

        if (subtotalEl) subtotalEl.textContent = `${subtotal.toFixed(2)} MAD`;
        if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Gratuite' : `${shipping} MAD`;
        if (totalEl) totalEl.textContent = `${total.toFixed(2)} MAD`;
    }
}

// ============================================
// Form Management
// ============================================
class FormManager {
    constructor() {
        this.initForms();
    }

    initForms() {
        // Contact form
        const contactForm = document.getElementById('contact-form');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleContactForm(contactForm);
            });
        }

        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLoginForm(loginForm);
            });
        }

        // Register form
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegisterForm(registerForm);
            });
        }
    }

    handleContactForm(form) {
        const formData = new FormData(form);
        // Simulate form submission
        setTimeout(() => {
            cartManager.showToast('Message envoyé avec succès!', 'success');
            form.reset();
        }, 500);
    }

    handleLoginForm(form) {
        const formData = new FormData(form);
        // Simulate login
        setTimeout(() => {
            cartManager.showToast('Connexion réussie!', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }, 500);
    }

    handleRegisterForm(form) {
        const formData = new FormData(form);
        const password = form.querySelector('#password').value;
        const confirmPassword = form.querySelector('#confirm-password').value;
        
        // Validate password match
        if (password !== confirmPassword) {
            cartManager.showToast('Les mots de passe ne correspondent pas', 'error');
            return;
        }
        
        // Validate password length
        if (password.length < 8) {
            cartManager.showToast('Le mot de passe doit contenir au moins 8 caractères', 'error');
            return;
        }
        
        // Validate terms acceptance
        const terms = form.querySelector('input[name="terms"]');
        if (!terms.checked) {
            cartManager.showToast('Veuillez accepter les conditions générales', 'error');
            return;
        }
        
        // Simulate registration
        setTimeout(() => {
            cartManager.showToast('Inscription réussie!', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1000);
        }, 500);
    }
}

// ============================================
// Navigation & Mobile Menu
// ============================================
class NavigationManager {
    constructor() {
        this.initNavigation();
    }

    initNavigation() {
        // Mobile menu toggle
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');

        if (hamburger && navMenu) {
            hamburger.addEventListener('click', () => {
                navMenu.classList.toggle('active');
                hamburger.classList.toggle('active');
            });

            // Close menu when clicking on a link
            const navLinks = navMenu.querySelectorAll('a');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    navMenu.classList.remove('active');
                    hamburger.classList.remove('active');
                });
            });

            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                    navMenu.classList.remove('active');
                    hamburger.classList.remove('active');
                }
            });

            // Prevent body scroll when menu is open
            hamburger.addEventListener('click', () => {
                if (navMenu.classList.contains('active')) {
                    document.body.style.overflow = 'hidden';
                } else {
                    document.body.style.overflow = '';
                }
            });
        }

        // Navbar scroll effect
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 50) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
            });
        }
    }
}

// ============================================
// Add to Cart Buttons
// ============================================
function initAddToCartButtons() {
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-add-cart')) {
            const productCard = e.target.closest('.product-card') || e.target.closest('.product-detail-info');
            if (!productCard) return;

            const productId = productCard.dataset.id || 
                             new URLSearchParams(window.location.search).get('id') || 
                             Math.floor(Math.random() * 1000);
            const name = productCard.querySelector('h3')?.textContent || 
                        document.getElementById('product-title')?.textContent || 
                        'Produit';
            let priceText = productCard?.querySelector('.product-price')?.textContent || 
                            document.getElementById('product-price')?.textContent || 
                            '0 MAD';
            
            // Handle old price format (if there's a span with old-price, get the new price)
            const oldPriceElement = productCard?.querySelector('.old-price');
            if (oldPriceElement) {
                // Use the new price (the one after old-price)
                const newPriceSpan = productCard.querySelector('.product-price span:last-child');
                if (newPriceSpan) {
                    priceText = newPriceSpan.textContent;
                }
            }
            
            const price = parseFloat(priceText.replace('MAD', '').replace(/,/g, '').trim()) || 0;
            const image = productCard.querySelector('img')?.src || 
                         document.getElementById('main-product-image')?.src || 
                         'https://via.placeholder.com/300x300';
            const quantity = parseInt(document.getElementById('quantity')?.value || '1');

            cartManager.addToCart(productId, name, price, image, quantity);
        }
    });
}

// ============================================
// Initialize Everything
// ============================================
const cartManager = new CartManager();
const searchManager = new SearchManager();
const filterManager = new FilterManager();
const productDetailManager = new ProductDetailManager();
const formManager = new FormManager();
const navigationManager = new NavigationManager();

let cartPageManager;
if (document.getElementById('cart-items-list')) {
    cartPageManager = new CartPageManager(cartManager);
}

initAddToCartButtons();

// Update cart on page load
document.addEventListener('DOMContentLoaded', () => {
    cartManager.updateCartCount();
    
    // Initialize search manager if search bar exists
    if (document.getElementById('search-bar')) {
        new SearchManager();
    }
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Add loading animation to buttons
    document.querySelectorAll('.btn-primary, .btn-secondary').forEach(btn => {
        btn.addEventListener('click', function() {
            if (this.type === 'submit' || this.classList.contains('btn-add-cart')) {
                const originalText = this.textContent;
                this.style.opacity = '0.7';
                this.style.pointerEvents = 'none';
                
                setTimeout(() => {
                    this.style.opacity = '1';
                    this.style.pointerEvents = 'auto';
                }, 1000);
            }
        });
    });
});

// Add fade out animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
`;
document.head.appendChild(style);

