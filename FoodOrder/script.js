let cart = {};
let cartTable = document.getElementById("cart");
let grandTotal = document.getElementById("grandTotal");

function addItem(name, price) {
    if (cart[name]) {
        cart[name].qty++;
    } else {
        cart[name] = { price: price, qty: 1 };
    }
    updateCart();
}

function removeItem(name) {
    delete cart[name];
    updateCart();
}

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
            </tr>
        `;
    }
    grandTotal.textContent = total;
}

function placeOrder() {
    if (Object.keys(cart).length === 0) {
        alert("Cart is empty!");
    } else {
        alert("Order placed successfully!");
        cart = {};
        updateCart();
    }
}
function showPayment() {
    let payment = document.querySelector('input[name="payment"]:checked').value;

    document.getElementById("upiBox").style.display = "none";
    document.getElementById("cardBox").style.display = "none";

    if (payment === "UPI") {
        document.getElementById("upiBox").style.display = "block";
    }

    if (payment === "Card") {
        document.getElementById("cardBox").style.display = "block";
    }
}
function placeOrder() {
    let cartRows = document.getElementById("cart").innerHTML.trim();
    if (cartRows === "") {
        alert("🛒 Cart is empty!");
        return;
    }

    let payment = document.querySelector('input[name="payment"]:checked').value;

    if (payment === "UPI" && document.getElementById("upiId").value === "") {
        alert("Enter UPI ID");
        return;
    }

    // Receipt data
    document.getElementById("receiptItems").innerHTML = cartRows;
    document.getElementById("receiptPayment").innerText = payment;
    document.getElementById("receiptTotal").innerText =
        document.getElementById("grandTotal").innerText;

    // Save order to history
    saveOrder(payment);

    document.getElementById("receipt").style.display = "block";

    document.getElementById("cart").innerHTML = "";
    document.getElementById("grandTotal").innerText = "0";
}
window.onload = function () {
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    let list = document.getElementById("orderHistory");

    orders.forEach(o => {
        let li = document.createElement("li");
        li.innerText = `${o.date} | ₹${o.total} | ${o.payment}`;
        list.appendChild(li);
    });
};





