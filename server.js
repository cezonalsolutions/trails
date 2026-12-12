
const express = require("express");
const app = express();

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>Foodnati | UPI Payment</title>

<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">

<style>
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    background: #f5f6f8;
    font-family: Poppins, sans-serif;
    min-height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.payment-card {
    width: 100%;
    max-width: 400px;
    background: white;
    border-radius: 24px;
    padding: 25px;
    box-shadow: 0 8px 40px #0000000a;
}

.brand {
    font-family: Fredoka, sans-serif;
    color: #07852d;
    font-size: 38px;
    text-align: center;
}

.subtitle {
    text-align: center;
    color: #777;
    font-size: 13px;
    margin-bottom: 30px;
}

label {
    font-size: 13px;
    font-weight: 500;
}

.amount-box {
    display: flex;
    align-items: center;
    border: 1.5px solid #ddd;
    border-radius: 12px;
    margin: 8px 0 22px;
    padding: 12px;
    font-size: 25px;
}

.amount-box input {
    width: 100%;
    border: none;
    outline: none;
    font-family: inherit;
    font-size: 25px;
    padding-left: 8px;
}

.pay-btn {
    width: 100%;
    border: none;
    background: #6739b7;
    color: white;
    padding: 16px;
    border-radius: 12px;
    font-family: inherit;
    font-weight: 600;
    font-size: 15px;
    cursor: pointer;
}

.pay-btn:active {
    transform: scale(.98);
}

.status {
    text-align: center;
    font-size: 12px;
    color: #777;
    margin-top: 15px;
}

.secure {
    text-align: center;
    color: #07852d;
    font-size: 12px;
    margin-top: 25px;
}
</style>
</head>

<body>

<div class="payment-card">

    <div class="brand">Foodnati</div>
    <div class="subtitle">UPI Payment Test</div>

    <label>Enter payment amount</label>

    <div class="amount-box">
        <span>₹</span>
        <input
            type="number"
            id="amount"
            value="1"
            min="1"
            step="0.01"
            inputmode="decimal"
        >
    </div>

    <button class="pay-btn" onclick="startPayment()">
        Pay via UPI
    </button>

    <div class="status" id="status"></div>

    <div class="secure">
        Pay using your installed UPI app
    </div>

</div>

<script>

function startPayment() {

    const amount = Number(
        document.getElementById("amount").value
    );

    const status = document.getElementById("status");

    if (!Number.isFinite(amount) || amount < 1) {
        status.textContent = "Please enter a valid amount.";
        return;
    }

    const upiId = "9502877675@ybl";

    const transactionRef = "FN" + Date.now();

    const params = new URLSearchParams({
        pa: upiId,
        pn: "Foodnati",
        am: amount.toFixed(2),
        cu: "INR",
        tn: "Foodnati Payment",
        tr: transactionRef
    });

    const upiUrl = "upi://pay?" + params.toString();

    status.textContent = "Opening your UPI app...";

    window.location.href = upiUrl;
}

document.addEventListener("visibilitychange", function() {

    if (document.visibilityState === "visible") {

        document.getElementById("status").textContent =
            "Payment status is not verified. Check your UPI app.";

    }

});

</script>

</body>
</html>
    `);
});

app.listen(PORT, "0.0.0.0", () => {
    console.log("Foodnati Payment Server running on port " + PORT);
});
