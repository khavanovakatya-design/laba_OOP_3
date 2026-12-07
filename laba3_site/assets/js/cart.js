document.addEventListener("DOMContentLoaded", function() {

    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopImmediatePropagation(); // Останавливаем другие скрипты
        });
    });
    
    const addToCartForms = document.querySelectorAll('.ajax-add-to-cart');

    addToCartForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault(); 
            e.stopImmediatePropagation()

            const mainQty = document.getElementById('main-qty-input');
            const hiddenQty = document.getElementById('product-qty-input');
            if (mainQty && hiddenQty) {
                hiddenQty.value = mainQty.value;
            }

            const url = this.action;
            const formData = new FormData(this);

            fetch(url, {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest' 
                }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showNotification(data.message);

                    const cartBadges = document.querySelectorAll('.cart-badge');
                    cartBadges.forEach(badge => {
                        badge.textContent = data.cart_total_items;
                    });
                }
            })
            .catch(error => {
                console.error('Ошибка:', error);
                showNotification('Ошибка при добавлении в корзину', true);
            });
        });
    });


    const mainQtyInput = document.getElementById('main-qty-input');
    const hiddenQtyInput = document.getElementById('product-qty-input');
    const btnDecrease = document.getElementById('btn-decrease');
    const btnIncrease = document.getElementById('btn-increase');

    if (mainQtyInput && hiddenQtyInput) {
        
        function syncQuantity() {
            hiddenQtyInput.value = mainQtyInput.value;
            const buyNowQty = document.getElementById('buy-now-qty-input');
            if (buyNowQty) {
                buyNowQty.value = mainQtyInput.value;
            }
        }

        if (btnDecrease) {
            btnDecrease.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopImmediatePropagation(); 
                
                let currentVal = parseInt(mainQtyInput.value) || 1;
                if (currentVal > 1) {
                    mainQtyInput.value = currentVal - 1;
                    syncQuantity();
                }
            });
        }

        if (btnIncrease) {
            btnIncrease.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopImmediatePropagation(); // Блокируем встроенный скрипт темы
                
                let currentVal = parseInt(mainQtyInput.value) || 1;
                mainQtyInput.value = currentVal + 1;
                syncQuantity();
            });
        }


        mainQtyInput.addEventListener('input', syncQuantity);


        syncQuantity();
    }


    function showNotification(message, isError = false) {
        const oldToast = document.getElementById('cart-toast');
        if (oldToast) oldToast.remove();

        const toast = document.createElement('div');
        toast.id = 'cart-toast';
        toast.style.cssText = `
            position: fixed; top: 20px; right: 20px; z-index: 9999;
            background-color: ${isError ? '#dc3545' : '#00234D'}; color: white; 
            padding: 15px 25px; border-radius: 5px; 
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            font-family: 'Poppins', sans-serif; font-size: 14px;
            transform: translateX(120%); transition: transform 0.3s ease;
            border-left: 5px solid ${isError ? '#ffc107' : '#28a745'};
        `;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => { toast.style.transform = 'translateX(0)'; }, 100);

        setTimeout(() => {
            toast.style.transform = 'translateX(120%)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    const wishlistToggles = document.querySelectorAll('.js-wishlist-toggle');

    wishlistToggles.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();

            const url = this.dataset.url;
            const svg = this.querySelector('svg');

            fetch(url, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]').value,
                },
            })
            .then(response => response.json())
            .then(data => {
                if (data.in_wishlist) {
                    this.classList.add('active');
                    svg.setAttribute('fill', '#F76B6A');
                    svg.setAttribute('stroke', '#F76B6A');
                    showNotification('Товар добавлен в избранное ❤');
                } else {
                    this.classList.remove('active');
                    svg.setAttribute('fill', 'none');
                    svg.setAttribute('stroke', 'black');
                    showNotification('Товар удалён из избранного');
                }

                document.querySelectorAll('.wishlist-badge').forEach(badge => {
                    badge.textContent = data.count;
                });
            })
            .catch(error => {
                console.error('Wishlist error:', error);
                showNotification('Ошибка при работе с избранным', true);
            });
        });
    });

    const wishlistRemoveBtns = document.querySelectorAll('.js-wishlist-remove');

    wishlistRemoveBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();

            const itemId = this.dataset.itemId;
            const removeUrl = `/wishlist/remove/${itemId}/`;

            fetch(removeUrl, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]').value,
                },
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    const card = document.getElementById(`wishlist-item-${itemId}`);
                    if (card) {
                        card.style.transition = 'opacity 0.3s ease';
                        card.style.opacity = '0';
                        setTimeout(() => card.remove(), 300);
                    }
                    showNotification('Товар удалён из избранного');

                    const header = document.querySelector('.section-heading');
                    if (header && data.count !== undefined) {
                        header.textContent = `My Wishlist (${data.count})`;
                    }
                    document.querySelectorAll('.wishlist-badge').forEach(b => b.textContent = data.count);
                }
            })
            .catch(error => {
                console.error('Wishlist remove error:', error);
            });
        });
    });

    const scrollBtn = document.getElementById('scrollup');

    if (scrollBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollBtn.style.display = 'block';
                scrollBtn.style.animation = 'fadeIn 0.3s';
            } else {
                scrollBtn.style.display = 'none';
            }
        });

        scrollBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});