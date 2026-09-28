# 🛰️ P2P Scope • Telegram App & Price Alert Engine

A high-performance **Telegram Mini App & Bot** that monitors real-time P2P prices for **Binance**, **Bybit**, and **RedotPay** (focused on **USDT / DZD** and major currencies), featuring automated **price range alerts**, cross-exchange spread calculations, and orderbook inspection.

---

## ⚡ Features

- **🔴 Binance P2P Live Engine**: Direct real-time feed of Best Buy, Best Sell, verified merchant ads, completion rates, and payment methods (`BaridiMob`, `Poste CCP`, `Postepay`, etc.).
- **🟡 Bybit P2P Live Engine**: Direct real-time OTC feed with mapped Algerian payment providers and limits.
- **🔴 RedotPay Tracker**: Market indicator and cross-platform arbitrage benchmark, with support for direct custom endpoint/token.
- **⚡ Live Arbitrage Calculator**: Instantly detects and calculates profit spreads (e.g. *Buy on Binance @ 244.44 DZD ➔ Sell on Bybit @ 254.10 DZD = +9.66 DZD / +3.95% profit*).
- **🚨 Smart Alert Engine**:
  - **Threshold Alerts**: Trigger when price drops below (≤) or rises above (≥) target.
  - **Range Alerts**: Trigger when price enters a defined range `[Min - Max]`.
  - **Automated Telegram Notifications**: Dispatched to user's chat with direct trading details and anti-spam cooldowns.
- **📱 Sleek Telegram Mini App (Web App)**:
  - Dark-mode crypto aesthetics (Glassmorphism, glowing badges, live sync indicator).
  - Orderbook drawer with merchant ratings, limits, and payment methods.
  - Interactive price alert creator modal with "Use Current" helper.
  - Telegram WebApp SDK integrated with haptic feedback.
- **🤖 Telegram Bot**:
  - Interactive commands (`/prices`, `/alert`, `/range`, `/myalerts`, `/help`).
  - Inline keyboards for instant refreshes, one-tap alert deletions, and Web App launching.

---

## 🚀 Quick Start Guide

### 1. Requirements
- **Node.js** (v18 or higher)
- **Telegram Bot Token** (from [@BotFather](https://t.me/BotFather))

### 2. Configure Environment (`.env`)
Edit the [.env](file:///e:/P2P%20Scope/.env) file:
```env
# Get from @BotFather
TELEGRAM_BOT_TOKEN=123456789:ABCdefGhIJKlmNoPQRstuVWXyz

# WebApp public URL (e.g. ngrok or deployed domain)
WEBAPP_URL=http://localhost:3000

# Default Currency
DEFAULT_FIAT=DZD
DEFAULT_CRYPTO=USDT

# Monitoring interval in seconds
CHECK_INTERVAL_SECONDS=30

# Alert Cooldown in minutes (prevents notification spam)
COOLDOWN_MINUTES=15

PORT=3000
```

### 3. Run the App
```bash
npm start
```

The server will start at:
```
http://localhost:3000
```

---

## 🤖 Telegram Bot Commands

| Command | Description | Example |
| :--- | :--- | :--- |
| `/start` | Launch menu with quick buttons & WebApp launcher | `/start` |
| `/prices` | Instant real-time comparison table of Binance vs Bybit | `/prices` |
| `/alert <exchange> <BUY\|SELL> <price>` | Set single target price alert | `/alert binance BUY 244.5` |
| `/range <exchange> <BUY\|SELL> <min> <max>` | Set target price range alert | `/range bybit BUY 242 245` |
| `/myalerts` | View and delete active alerts with one-tap buttons | `/myalerts` |
| `/help` | Detailed command documentation | `/help` |

> **Exchange Options:** `binance`, `bybit`, `all`  
> **Trade Side:** `BUY` (you buy crypto from advertiser), `SELL` (you sell crypto to advertiser)

---

## 📱 Setting Up the Telegram Mini App

To make the app open natively inside Telegram:
1. Open [@BotFather](https://t.me/BotFather) on Telegram.
2. Send `/newapp` and select your bot.
3. Provide an app title and description (e.g., `P2P Scope`).
4. Upload an icon or image if prompted.
5. Set the **Web App URL** to your server's public HTTPS URL (e.g. via `ngrok http 3000` or your cloud server domain).
6. Set `WEBAPP_URL=https://your-domain.ngrok-free.app` in `.env`.
7. Users can now tap **"📱 Open P2P Scope"** inside the bot to launch the full interactive dashboard!

---

## 📁 Project Structure

```
P2P Scope/
├── .env                  # Environment configuration
├── .env.example          # Sample environment variables
├── package.json          # Node dependencies & scripts
├── data/
│   └── alerts.json       # Persisted user alerts
├── src/
│   ├── config.js         # Central configuration
│   ├── server.js         # Express API & background alert runner
│   ├── bot/
│   │   └── telegramBot.js# Telegram Bot commands & push notifications
│   └── services/
│       ├── binance.js    # Binance P2P API engine
│       ├── bybit.js      # Bybit P2P OTC API engine
│       ├── redotpay.js   # RedotPay tracker & arbitrage engine
│       └── alertManager.js# Price condition evaluator & persistence
└── public/
    ├── index.html        # Telegram Mini App layout
    ├── style.css         # Dark theme glassmorphic design
    └── app.js            # Mini App client logic & Telegram SDK
```

---

## 📡 REST API Reference

- `GET /api/prices?fiat=DZD&crypto=USDT` - Fetches aggregated market rates from Binance, Bybit, RedotPay, plus arbitrage spread.
- `GET /api/alerts?chatId=<id>` - Retrieves user's alerts.
- `POST /api/alerts` - Creates a new target or range alert.
- `DELETE /api/alerts/:id` - Deletes an alert.
- `GET /api/config` - Fetches server configuration.
