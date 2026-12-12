const express = require("express");
const app = express();

const PORT = process.env.PORT || 3000;
const UPI_ID = "9502877675@ybl";

app.use(express.json({ limit: "10kb" }));

// Server request logs
app.use((req, res, next) => {
    console.log(
        new Date().toISOString(),
        req.method,
        req.path
    );
    next();
});

// Frontend debug logs
app.post("/api/payment-log", (req, res) => {
    const { event, details } = req.body || {};

    console.log("[UPI DEBUG]", JSON.stringify({
        time: new Date().toISOString(),
        event: String(event || "").slice(0, 100),
        details: String(details || "").slice(0, 1000)
    }));

    res.json({ success: true });
});

// Generate payment link
app.post("/api/create-payment", (req, res) => {
    try {
        const amount = Number(req.body.amount);

        if (!Number.isFinite(amount) || amount < 1) {
            return res.status(400).json({
                success: false,
                error: "Invalid payment amount"
            });
        }

        const transactionId = "FN" + Date.now();

        const params = new URLSearchParams({
            pa: UPI_ID,
            pn: "Foodnati",
            am: amount.toFixed(2),
            cu: "INR",
            tn: "Foodnati Payment",
            tr: transactionId
        });

        const query = params.toString();

        const upiUrl = "upi://pay?" + query;

        const phonePeIntent =
            "intent://pay?" + query +
            "#Intent;" +
            "scheme=upi;" +
            "package=com.phonepe.app;" +
            "end";

        const phonePeIOS = "phonepe://pay?" + query;

        console.log("[PAYMENT CREATED]", {
            transactionId,
            amount,
            upiId: UPI_ID
        });

        res.json({
            success: true,
            transactionId,
            upiUrl,
            phonePeIntent,
            phonePeIOS
        });

    } catch (error) {

        console.error("[PAYMENT ERROR]", error);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.get("/", (req, res) => {

    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>

<meta charset="UTF-8">

<meta name="viewport"
content="width=device-width, initial-scale=1.0">

<title>Foodnati | PhonePe Payment</title>

<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Poppins:wght@400;500;600&display=swap"
rel="stylesheet">

<style>

* {
    box-sizing: border-box;
}

body {
    margin: 0;
    background: #f5f6f8;
    font-family: Poppins, sans-serif;
    padding: 20px;
    min-height: 100dvh;
    display: flex;
    justify-content: center;
    align-items: center;
}

.payment-card {
    width: 100%;
    max-width: 420px;
    background: white;
    border-radius: 24px;
    padding: 24px;
    box-shadow: 0 8px 40px #0000000a;
}

.brand {
    font-family: Fredoka, sans-serif;
    color: #07852d;
    font-size: 40px;
    text-align: center;
}

.subtitle {
    text-align: center;
    color: #777;
    font-size: 13px;
    margin-bottom: 28px;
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
    padding: 14px;
    margin: 8px 0 22px;
    font-size: 25px;
}

.amount-box input {
    width: 100%;
    border: none;
    outline: none;
    font-size: 25px;
    font-family: inherit;
    padding-left: 8px;
}

button {
    width: 100%;
    border: none;
    padding: 15px;
    border-radius: 12px;
    font-family: inherit;
    font-weight: 600;
    font-size: 14px;
    cursor: pointer;
}

.phonepe-btn {
    background: #6739b7;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
}

.phonepe-icon {
    background: white;
    color: #6739b7;
    border-radius: 50%;
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    font-size: 20px;
}

.upi-btn {
    background: #e9f7ee;
    color: #07852d;
    margin-top: 12px;
}

.status {
    font-size: 12px;
    text-align: center;
    color: #777;
    margin-top: 15px;
}

.debug-title {
    font-size: 13px;
    margin-top: 25px;
    font-weight: 600;
}

.debug-box {
    background: #111827;
    color: #86efac;
    padding: 12px;
    border-radius: 10px;
    font-family: monospace;
    font-size: 11px;
    max-height: 200px;
    overflow: auto;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    margin-top: 8px;
}

.overlay {
    position: fixed;
    inset: 0;
    background: #0007;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 25px;
    z-index: 999;
}

.popup {
    width: 100%;
    max-width: 330px;
    background: white;
    border-radius: 22px;
    padding: 24px;
    text-align: center;
}

.popup h3 {
    margin: 0 0 12px;
}

.popup p {
    font-size: 13px;
    color: #666;
}

.open-btn {
    background: #6739b7;
    color: white;
    margin-top: 15px;
}

.cancel-btn {
    background: #f3f4f6;
    color: #333;
    margin-top: 10px;
}

</style>
</head>

<body>

<div class="payment-card">

    <div class="brand">Foodnati</div>

    <div class="subtitle">
        Direct UPI Payment Test
    </div>

    <label>Enter payment amount</label>

    <div class="amount-box">
        <span>₹</span>
        <input
            id="amount"
            type="number"
            value="1"
            min="1"
            step="0.01"
            inputmode="decimal"
        >
    </div>

    <button class="phonepe-btn"
    onclick="preparePayment('phonepe')">

        <span class="phonepe-icon">पे</span>

        Pay with PhonePe

    </button>

    <button class="upi-btn"
    onclick="preparePayment('upi')">

        Pay with other UPI apps

    </button>

    <div class="status" id="status">
        Pay using your installed UPI app
    </div>

    <div class="debug-title">
        Payment Debug Logs
    </div>

    <div class="debug-box" id="debugBox"></div>

</div>

<div class="overlay" id="permissionPopup">

    <div class="popup">

        <h3 id="popupTitle">Open PhonePe?</h3>

        <p id="popupMessage">
            Foodnati wants to open PhonePe
            to complete your payment.
        </p>

        <button class="open-btn"
        onclick="launchPayment()">
            Open App
        </button>

        <button class="cancel-btn"
        onclick="cancelPayment()">
            Cancel
        </button>

    </div>

</div>

<script>

let paymentData = null;
let paymentMode = "phonepe";
let launchTime = 0;
let appLeft = false;
let launchPending = false;

const isAndroid = /Android/i.test(navigator.userAgent);

const isIOS =
    /iPhone|iPad|iPod/i.test(navigator.userAgent);

const isWhatsApp =
    /WhatsApp/i.test(navigator.userAgent);

function log(event, details = "") {

    const time = new Date().toLocaleTimeString();

    const debugBox =
        document.getElementById("debugBox");

    debugBox.textContent +=
        "[" + time + "] " +
        event + " " + details + "\\n";

    debugBox.scrollTop = debugBox.scrollHeight;

    console.log("[UPI]", event, details);

    fetch("/api/payment-log", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            event,
            details
        }),
        keepalive: true
    }).catch(() => {});
}

function setStatus(message) {
    document.getElementById("status")
        .textContent = message;
}

log("PAGE_LOADED");

log("DEVICE",
    isAndroid ? "Android" :
    isIOS ? "iOS" : "Desktop"
);

log("USER_AGENT", navigator.userAgent);

if (isWhatsApp) {
    log("WHATSAPP_BROWSER_DETECTED");
}

async function preparePayment(mode) {

    if (launchPending) return;

    paymentMode = mode;
    paymentData = null;

    const amount = Number(
        document.getElementById("amount").value
    );

    if (!Number.isFinite(amount) || amount < 1) {
        setStatus("Please enter a valid amount.");
        log("INVALID_AMOUNT");
        return;
    }

    launchPending = true;

    setStatus("Preparing payment...");

    log("PAYMENT_REQUESTED",
        mode + " | Amount: " + amount
    );

    try {

        const response = await fetch(
            "/api/create-payment",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ amount })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.error || "Payment creation failed"
            );
        }

        paymentData = data;

        log("PAYMENT_CREATED", data.transactionId);

        log("UPI_LINK", data.upiUrl);

        document.getElementById("popupTitle")
            .textContent =
            mode === "phonepe"
            ? "Open PhonePe?"
            : "Open UPI App?";

        document.getElementById("popupMessage")
            .textContent =
            "Foodnati wants to open " +
            (mode === "phonepe"
                ? "PhonePe"
                : "your UPI app") +
            " to complete your payment of ₹" +
            amount.toFixed(2);

        document.getElementById("permissionPopup")
            .style.display = "flex";

        log("CONFIRMATION_POPUP_SHOWN");

    } catch (error) {

        log("CREATE_PAYMENT_FAILED", error.message);

        setStatus(error.message);

    } finally {

        launchPending = false;
    }
}

function launchPayment() {

    if (!paymentData) {
        log("NO_PAYMENT_DATA");
        return;
    }

    document.getElementById("permissionPopup")
        .style.display = "none";

    log("USER_CONFIRMED_OPEN_APP");

    let targetUrl = paymentData.upiUrl;

    if (paymentMode === "phonepe") {

        if (isAndroid) {
            targetUrl = paymentData.phonePeIntent;
        } else if (isIOS) {
            targetUrl = paymentData.phonePeIOS;
        }
    }

    if (!isAndroid && !isIOS) {

        log("UNSUPPORTED_DEVICE");

        setStatus(
            "Please open this website on your mobile."
        );

        return;
    }

    launchTime = Date.now();
    appLeft = false;

    log("LAUNCHING_APP", targetUrl);

    setStatus("Opening payment app...");

    try {

        window.location.href = targetUrl;

    } catch (error) {

        log("APP_LAUNCH_ERROR", error.message);

        setStatus(
            "Unable to open payment app."
        );

        return;
    }

    setTimeout(() => {

        if (!appLeft &&
            document.visibilityState === "visible") {

            log("APP_LAUNCH_NOT_CONFIRMED");

            setStatus(
                "App did not open? Try other UPI apps " +
                "or open this page in Chrome or Safari."
            );
        }

    }, 3000);
}

function cancelPayment() {

    document.getElementById("permissionPopup")
        .style.display = "none";

    paymentData = null;

    log("USER_CANCELLED_POPUP");

    setStatus("Payment cancelled.");
}

document.addEventListener(
    "visibilitychange",
    function() {

        if (!launchTime) return;

        if (document.visibilityState === "hidden") {

            appLeft = true;

            log("PAGE_HIDDEN",
                "Possible external app launch"
            );

        } else if (appLeft) {

            log("USER_RETURNED",
                "Elapsed: " +
                (Date.now() - launchTime) + "ms"
            );

            setStatus(
                "Returned from payment app. " +
                "Payment status is not verified."
            );

            launchTime = 0;
        }
    }
);

window.addEventListener("blur", function() {

    if (launchTime) {
        log("WINDOW_BLUR");
    }
});

window.addEventListener("focus", function() {

    if (launchTime) {
        log("WINDOW_FOCUS");
    }
});

window.addEventListener("error", function(event) {

    log("JAVASCRIPT_ERROR", event.message);
});

window.addEventListener(
    "unhandledrejection",
    function(event) {

        log("PROMISE_ERROR",
            String(event.reason)
        );
    }
);

</script>

</body>
</html>
    `);
});

app.listen(PORT, "0.0.0.0", () => {

    console.log(
        "Foodnati Payment Server running on port " +
        PORT
    );

    console.log("UPI ID:", UPI_ID);
    console.log("Payment debug logging enabled");

});
