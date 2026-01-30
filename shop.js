// نظام سلة المشتريات الكامل لموقع Fit Me

let cart = JSON.parse(localStorage.getItem('fitme-cart')) || [];

// تحديث عدد العناصر في السلة
function updateCartCount() {
    const cartCounts = document.querySelectorAll('.cart-count');
    if (cartCounts.length > 0) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCounts.forEach(cartCount => {
            cartCount.textContent = totalItems;
            // عرض/إخفاء العداد
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        });
    }
}

// إضافة منتج إلى السلة
function addToCart(productName, productPrice, productImage) {
    // البحث عن المنتج إذا كان موجوداً
    const existingItem = cart.find(item => item.name === productName);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        });
    }
    
    // حفظ في localStorage
    localStorage.setItem('fitme-cart', JSON.stringify(cart));
    
    // تحديث العداد
    updateCartCount();
    
    // عرض رسالة تأكيد
    showNotification(`Added "${productName}" to cart!`);
}

// إزالة منتج من السلة
function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('fitme-cart', JSON.stringify(cart));
    updateCartCount();
    renderCartItems(); // إعادة عرض السلة
}

// تحديث كمية المنتج
function updateQuantity(index, change) {
    cart[index].quantity += change;
    
    // التأكد من أن الكمية لا تقل عن 1
    if (cart[index].quantity < 1) {
        removeFromCart(index);
        return;
    }
    
    localStorage.setItem('fitme-cart', JSON.stringify(cart));
    updateCartCount();
    renderCartItems(); // إعادة عرض السلة
}

// عرض السلة في صفحة السلة
function renderCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSummary = document.getElementById('cart-summary');
    const emptyCart = document.getElementById('empty-cart');
    const subtotalElement = document.getElementById('subtotal');
    const taxElement = document.getElementById('tax');
    const totalElement = document.getElementById('total');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        if (emptyCart) emptyCart.style.display = 'block';
        if (cartSummary) cartSummary.style.display = 'none';
        if (cartItemsContainer) cartItemsContainer.innerHTML = '';
        return;
    }
    
    if (emptyCart) emptyCart.style.display = 'none';
    if (cartSummary) cartSummary.style.display = 'block';
    
    // حساب الإجماليات
    let subtotal = 0;
    cartItemsContainer.innerHTML = '';
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
                <h3 class="cart-item-title">${item.name}</h3>
                <p class="cart-item-price">$${item.price.toFixed(2)}</p>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-control">
                    <button onclick="updateQuantity(${index}, -1)" class="quantity-btn">-</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button onclick="updateQuantity(${index}, 1)" class="quantity-btn">+</button>
                </div>
                <button onclick="removeFromCart(${index})" class="remove-item">
                    🗑️
                </button>
            </div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    
    // حساب الضريبة والإجمالي
    const tax = subtotal * 0.15; // 15% ضريبة
    const total = subtotal + tax;
    
    if (subtotalElement) subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    if (taxElement) taxElement.textContent = `$${tax.toFixed(2)}`;
    if (totalElement) totalElement.textContent = `$${total.toFixed(2)}`;
}

// عرض إشعار
function showNotification(message) {
    // إنشاء عنصر الإشعار إذا لم يكن موجوداً
    let notification = document.getElementById('fitme-notification');
    
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'fitme-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: hsl(270 50% 40%);
            color: white;
            padding: 15px 20px;
            border-radius: 30px;
            z-index: 10000;
            display: none;
            align-items: center;
            gap: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            font-family: "DM Sans", sans-serif;
            font-size: 14px;
        `;
        document.body.appendChild(notification);
    }
    
    notification.innerHTML = `
        <span style="font-size: 18px;">✓</span>
        <span>${message}</span>
    `;
    
    notification.style.display = 'flex';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// إتمام عملية الشراء
function checkout() {
    if (cart.length === 0) {
        showNotification("Your cart is empty!");
        return;
    }
    
    showNotification("Processing your order...");
    
    // هنا يمكنك إضافة منطق الدفع الفعلي
    setTimeout(() => {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 1.15;
        alert(`Order placed successfully!\nTotal: $${total.toFixed(2)}\nThank you for your purchase!`);
        
        cart = [];
        localStorage.setItem('fitme-cart', JSON.stringify(cart));
        updateCartCount();
        
        // إذا كنا في صفحة السلة، نعيد عرضها
        if (document.getElementById('cart-items')) {
            renderCartItems();
        }
    }, 1500);
}

// تهيئة أزرار إضافة إلى السلة
function initializeAddToCartButtons() {
    // إضافة أزرار إضافة إلى السلة لجميع البطاقات
    document.querySelectorAll('.card-1-btn').forEach((button) => {
        // منع النقر المزدوج
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // الحصول على معلومات المنتج
            const card = this.closest('.card-1, .card-2, .card-3, .card-4, .card-5, .card-6');
            if (!card) return;
            
            const productNameElement = card.querySelector('.card-1-h3');
            const productPriceElement = card.querySelector('.card-1-prece, .card-1-price');
            const productImageElement = card.querySelector('.card-1-img');
            
            if (!productNameElement || !productPriceElement || !productImageElement) return;
            
            const productName = productNameElement.textContent;
            const productPriceText = productPriceElement.textContent;
            const productPrice = parseFloat(productPriceText.replace('$', '').trim());
            const productImage = productImageElement.src;
            
            // إضافة إلى السلة
            addToCart(productName, productPrice, productImage);
        });
    });
}

// التهيئة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    
    // إذا كنا في صفحة السلة، نعرض العناصر
    if (document.getElementById('cart-items')) {
        renderCartItems();
    }
    
    // تهيئة أزرار إضافة إلى السلة
    setTimeout(() => {
        initializeAddToCartButtons();
    }, 500);
});

// الدوال القديمة (للتوافق)
function aaa(){
    let a = document.querySelector(".card-1")
    let q = document.querySelector(".card-2")
    let w = document.querySelector(".card-3")
    let b = document.querySelector(".card-4")
    let c = document.querySelector(".card-5")
    let v = document.querySelector(".card-6")

    if(a && a.style.display ==="none") a.style.display = "block";
    if(v && v.style.display ==="none") v.style.display = "block";
    if(b && b.style.display ==="none") b.style.display = "block";
    if(c && c.style.display ==="none") c.style.display = "block";
    if(q && q.style.display ==="none") q.style.display = "block";
    if(w && w.style.display ==="none") w.style.display = "block";
}

function sss(){
    let e = document.querySelector(".card-1")
    let r = document.querySelector(".card-4")
    let t = document.querySelector(".card-5")
    let y = document.querySelector(".card-6")

    if(e) e.style.display = "none";
    if(r) r.style.display = "none";
    if(t) t.style.display = "none";
    if(y) y.style.display = "none";
}

function ddd(){
    let a = document.querySelector(".card-2")
    let b = document.querySelector(".card-3")
    let c = document.querySelector(".card-5")
    let v = document.querySelector(".card-6")

    if(a) a.style.display = "none";
    if(b) b.style.display = "none";
    if(c) c.style.display = "none";
    if(v) v.style.display = "none";
}

function btn(){
    let bttn = document.querySelector(".card-1-btn")
    if(bttn){
        if(bttn.style.display ==="block"){
            bttn.style.display = "none";
        }else{
            bttn.style.display = "none"
        }
    }
}








// في ملف shop.js، استبدل دالة checkout بهذا:

// إتمام عملية الشراء
// في shop.js، تأكد أن دالة checkout هكذا:
function checkout() {
    if (cart.length === 0) {
        showNotification("Your cart is empty!");
        return;
    }
    
    // توجيه مباشر إلى checkout.html
    window.location.href = 'checkout.html';
}