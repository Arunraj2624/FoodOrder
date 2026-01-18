const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const ordersFile = path.join(__dirname, 'orders.json');

// auto-create orders.json
if (!fs.existsSync(ordersFile)) {
    fs.writeFileSync(ordersFile, JSON.stringify([]));
}

app.get('/', (req, res) => {
    res.send("Backend running successfully");
});

app.post('/order', (req, res) => {
    const order = req.body;

    const orders = JSON.parse(fs.readFileSync(ordersFile));
    orders.push({ ...order, date: new Date().toLocaleString() });

    fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));

    res.json({ message: "Order saved successfully" });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
