// ====== الثوابت ومفتاح التخزين ======
const CART_STORAGE_KEY = 'cartItems';
const PRIMARY_COLOR = '#E74C3C'; // لون الزر الأساسي (لتنسيق SweetAlert2)
const DEFAULT_IMAGE = 'images/default-meal.png'; // مسار صورة افتراضية في حالة عدم العثور على صورة العنصر

// ******************************************************
//             1. وظائف إدارة التخزين المحلي
// ******************************************************

/**
 * جلب عناصر السلة من التخزين المحلي.
 * @returns {Array} قائمة العناصر في السلة.
 */
function getCartItems() {
    const itemsJson = localStorage.getItem(CART_STORAGE_KEY);
    // إذا لم يكن هناك شيء، قم بإرجاع مصفوفة فارغة
    return itemsJson ? JSON.parse(itemsJson) : [];
}

/**
 * حفظ عناصر السلة في التخزين المحلي.
 * @param {Array} items - قائمة العناصر المراد حفظها.
 */
function saveCartItems(items) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}


// ******************************************************
//           2. وظائف إضافة وحذف العناصر (تم إضافة imageSrc)
// ******************************************************

/**
 * إضافة عنصر جديد (وجبة أو مشروب) إلى السلة.
 * يتم استدعاء هذه الدالة عند الضغط على زر "أضف للسلة" في صفحات القائمة.
 * @param {string} id - المعرف الفريد للعنصر.
 * @param {string} name - اسم العنصر.
 * @param {number} price - سعر العنصر.
 * @param {string} imageSrc - مسار صورة العنصر.
 */
function addToCart(id, name, price, imageSrc) {
    let cart = getCartItems();
    
    // التحقق مما إذا كان العنصر موجوداً مسبقاً
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        // 🛠️ يتم حفظ imageSrc الآن في بيانات العنصر
        cart.push({ id, name, price: parseFloat(price), quantity: 1, imageSrc });
    }

    saveCartItems(cart);
    
    // عرض رسالة نجاح جميلة باستخدام SweetAlert2 (Toast)
    Swal.fire({
        icon: 'success',
        title: 'تم الإضافة!',
        text: `${name} أُضيف إلى السلة بنجاح.`,
        toast: true,
        position: 'bottom-end', // يظهر في أسفل اليسار (لأن الموقع عربي)
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
    });
    
    // تحديث عرض السلة إذا كنا في صفحة السلة حالياً
    if (document.getElementById('cart-body')) {
        updateCartDisplay();
    }
}

/**
 * حذف عنصر محدد من السلة.
 * يتم ربط هذه الدالة بزر الحذف في صفحة cart.html.
 * @param {string} id - المعرف الفريد للعنصر المراد حذفه.
 */
function removeItem(id) {
    let cart = getCartItems();
    
    // استخدام SweetAlert2 لتأكيد الحذف الفردي
    Swal.fire({
        title: 'هل تريد حذف هذا الصنف؟',
        text: "لا يمكن التراجع عن هذا الإجراء!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: PRIMARY_COLOR,
        cancelButtonColor: '#777',
        confirmButtonText: 'نعم، احذفه',
        cancelButtonText: 'إلغاء'
    }).then((result) => {
        if (result.isConfirmed) {
            cart = cart.filter(item => item.id !== id);
            saveCartItems(cart);
            updateCartDisplay();
            
            Swal.fire(
                'تم الحذف!',
                'تمت إزالة العنصر من سلة المشتريات.',
                'success'
            );
        }
    });
}


// ******************************************************
//           3. وظائف عرض وتحديث صفحة السلة (تم تعديل هيكل الجدول)
// ******************************************************

/**
 * تحديث محتوى جدول السلة والإجمالي الكلي في cart.html.
 */
function updateCartDisplay() {
    const cartBody = document.getElementById('cart-body');
    const cartTotalElement = document.getElementById('cart-total');
    if (!cartBody || !cartTotalElement) return; // الخروج إذا لم تكن في صفحة السلة

    const cart = getCartItems();
    let total = 0;
    cartBody.innerHTML = ''; // تفريغ المحتوى الحالي للجدول

    if (cart.length === 0) {
        // 🛠️ تم تعديل colspan ليتناسب مع 6 أعمدة (الصنف، الصورة، السعر، الكمية، الإجمالي، الإجراء)
        cartBody.innerHTML = '<tr><td colspan="6">سلة المشتريات فارغة.</td></tr>';
        cartTotalElement.textContent = '0.00 دراهم';
        return;
    }

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const row = document.createElement('tr');
        // 🛠️ تم إضافة الخلية الثانية لعمود الصورة:
        row.innerHTML = `
            <td>${item.name}</td>
            <td><img src="${item.imageSrc || DEFAULT_IMAGE}" alt="${item.name}" class="cart-item-image"></td> 
            <td>${item.price.toFixed(2)} دراهم</td>
            <td>${item.quantity}</td>
            <td>${itemTotal.toFixed(2)} دراهم</td>
            <td>
                <button class="btn remove-btn" data-id="${item.id}" 
                        style="background-color: #C0392B; padding: 5px 10px; font-size: 0.9em;">
                    حذف
                </button>
            </td>
        `;
        cartBody.appendChild(row);
    });

    cartTotalElement.textContent = `${total.toFixed(2)} دراهم`;

    // ربط أزرار الحذف الجديدة بوظيفة removeItem
    document.querySelectorAll('.remove-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            removeItem(id);
        });
    });
}


// ******************************************************
//             4. وظائف الأزرار والتأكيدات
// ******************************************************

/**
 * تفريغ السلة بالكامل بعد تأكيد المستخدم.
 */
function handleClearCart() {
    // استخدام SweetAlert2 لرسالة تأكيد تفريغ السلة
    Swal.fire({
        title: 'هل أنت متأكد من التفريغ؟',
        text: "سيتم حذف جميع الأصناف من سلة المشتريات!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: PRIMARY_COLOR,
        cancelButtonColor: '#34495E',
        confirmButtonText: 'نعم، قم بالتفريغ!',
        cancelButtonText: 'إلغاء الأمر',
        reverseButtons: true
    }).then((result) => {
        if (result.isConfirmed) {
            saveCartItems([]); // مسح جميع العناصر
            updateCartDisplay(); // تحديث العرض
            
            Swal.fire(
                'تم التفريغ!',
                'سلة المشتريات الآن فارغة.',
                'success'
            );
        }
    });
}

/**
 * معالجة إتمام الطلب وعرض رسالة نجاح.
 */
function handleCheckout() {
    const cart = getCartItems();
    if (cart.length === 0) {
        Swal.fire({
            icon: 'error',
            title: 'السلة فارغة',
            text: 'الرجاء إضافة بعض الأصناف قبل إتمام الطلب.',
            confirmButtonColor: PRIMARY_COLOR
        });
        return;
    }

    // هنا يتم وضع كود إرسال الطلب إلى الخادم (إذا كان المشروع يتضمن Backend)

    // رسالة نجاح جميلة باستخدام SweetAlert2
    Swal.fire({
        icon: 'success',
        title: 'تهانينا!',
        text: 'تم إرسال طلبك بنجاح. سيتم التواصل معك قريباً لتأكيد تفاصيل التوصيل.',
        confirmButtonText: 'حسناً',
        confirmButtonColor: PRIMARY_COLOR
    });
    
    // تفريغ السلة بعد إتمام الطلب الناجح
    saveCartItems([]); 
    updateCartDisplay(); 
}


// ******************************************************
//                5. تهيئة المشروع والأحداث (تم تعديل جلب الصورة)
// ******************************************************

document.addEventListener('DOMContentLoaded', () => {
    // -----------------------------------------------------
    // تهيئة وظائف سلة المشتريات إذا كنا في صفحة cart.html
    // -----------------------------------------------------
    if (document.getElementById('cart-body')) {
        updateCartDisplay(); // عرض السلة عند تحميل الصفحة
        
        // ربط زر تفريغ السلة
        const clearCartBtn = document.getElementById('clear-cart-btn');
        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', handleClearCart);
        }

        // ربط زر إتمام الطلب
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', handleCheckout);
        }
    }


    // -----------------------------------------------------
    // تهيئة وظائف إضافة العناصر في صفحات القائمة (الوجبات والمشروبات)
    // -----------------------------------------------------
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.meal-card');
            if (!card) return;

            // جلب البيانات من Card (يجب أن تكون موجودة في HTML: data-id، h3، .price)
            const id = card.dataset.id || `item-${Math.random().toString(36).substr(2, 9)}`;
            const name = card.querySelector('h3').textContent;
            
            // 🛠️ جلب مسار الصورة من عنصر <img> داخل البطاقة
            const imageElement = card.querySelector('img');
            const imageSrc = imageElement ? imageElement.src : DEFAULT_IMAGE;
            
            // استخراج السعر وتصفية العملة
            const priceText = card.querySelector('.price').textContent;
            // يجب التأكد أننا نستخدم "دراهم" هنا كما في الـ HTML
            const price = parseFloat(priceText.replace('دراهم', '').trim());

            if (name && price) {
                // 🛠️ تمرير مسار الصورة إلى addToCart
                addToCart(id, name, price, imageSrc);
            } else {
                 Swal.fire({
                    icon: 'error',
                    title: 'خطأ في البيانات',
                    text: 'تعذر إضافة العنصر، تأكد من وجود سعر واسم صحيحين في هيكل HTML للعنصر.',
                    confirmButtonColor: PRIMARY_COLOR
                });
            }
        });
    });
});