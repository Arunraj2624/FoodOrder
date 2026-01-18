let cart = {};
let lastOrder = null;

const cartTable = document.getElementById("cart");
const grandTotal = document.getElementById("grandTotal");

// ADD ITEM
function addItem(name, price) {
    cart[name] ? cart[name].qty++ : cart[name] = { price, qty: 1 };
    updateCart();
}

// REMOVE ITEM
function removeItem(name) {
    delete cart[name];
    updateCart();
}

// UPDATE CART
function updateCart() {
    cartTable.innerHTML = "";
    let total = 0;

    for (let item in cart) {
        let itemTotal = cart[item].price * cart[item].qty;
        total += itemTotal;

        cartTable.innerHTML += `
            <tr>
                <td>${item}</td>
                <td>₹${cart[item].price}</td>
                <td>${cart[item].qty}</td>
                <td>₹${itemTotal}</td>
                <td><button onclick="removeItem('${item}')">Remove</button></td>
            </tr>`;
    }
    grandTotal.innerText = total;
}

// PAYMENT TOGGLE
function togglePayment() {
    ["upiBox","bankBox","cardBox"].forEach(id =>
        document.getElementById(id).style.display = "none"
    );

    let method = document.querySelector('input[name="payment"]:checked')?.value;
    if (method === "UPI") upiBox.style.display = "block";
    if (method === "NetBanking") bankBox.style.display = "block";
    if (method === "Card") cardBox.style.display = "block";
}

// PLACE ORDER
function placeOrder() {
    if (!Object.keys(cart).length) return alert("🛒 Cart empty");

    let payment = document.querySelector('input[name="payment"]:checked');
    if (!payment) return alert("❌ Select payment");

    lastOrder = {
        items: JSON.parse(JSON.stringify(cart)),
        total: grandTotal.innerText,
        payment: payment.value,
        date: new Date().toLocaleString()
    };

    showReceipt();
    saveOrderToBackend();
}

// SHOW RECEIPT
function showReceipt() {
    const tbody = document.getElementById("rItems");
    tbody.innerHTML = "";

    for (let item in lastOrder.items) {
        let p = lastOrder.items[item];
        tbody.innerHTML += `
            <tr>
                <td>${item}</td>
                <td>${p.qty}</td>
                <td>₹${p.price}</td>
                <td>₹${p.qty * p.price}</td>
            </tr>`;
    }

    rDate.innerText = lastOrder.date;
    rPayment.innerText = lastOrder.payment;
    rTotal.innerText = lastOrder.total;
    receipt.style.display = "block";
}

// SAVE TO BACKEND
function saveOrderToBackend() {
    fetch("http://localhost:3000/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            items: lastOrder.items,
            total: lastOrder.total,
            paymentMethod: lastOrder.payment
        })
    })
    .then(res => res.json())
    .then(() => {
        alert("✅ Order saved");
        cart = {};
        updateCart();
    })
    .catch(err => alert("❌ Server error"));
}

// GENERATE QR
function generateQR() {
    let upi = upiId.value.trim();
    if (!upi) return qrBox.style.display = "none";

    let url = `upi://pay?pa=${upi}&pn=FoodOrder&am=${grandTotal.innerText}&cu=INR`;
    upiQR.src =
        "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" +
        encodeURIComponent(url);

    qrBox.style.display = "block";
}

// DOWNLOAD PDF
function downloadReceipt() {
    if (!lastOrder) return alert("❌ No receipt");

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text("Food Order Receipt", 20, 20);
    doc.text("Date: " + lastOrder.date, 20, 30);
    doc.text("Payment: " + lastOrder.payment, 20, 40);

    let y = 55;
    for (let item in lastOrder.items) {
        let p = lastOrder.items[item];
        doc.text(`${item} | Qty:${p.qty} | ₹${p.price}`, 20, y);
        y += 10;
    }

    doc.text("Total: ₹" + lastOrder.total, 20, y + 10);
    doc.save("Food_Order_Receipt.pdf");
}
