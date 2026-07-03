# 📱 R.R. Erectors — Business Manager App

> Premium mobile business manager for M/S R.R. Erectors, Meerut

## Features

- **📋 Enquiry Tracker** — Add & manage client enquiries with status (New/Quoted/Won/Lost)
- **🧾 Quotation Builder** — Create professional quotes with GST (5%/12%/18%/28%) breakdown
- **💰 Invoice Manager** — Track payment status (Pending/Partial/Paid)
- **📞 Follow-up Tracker** — Never miss a client call with priority system
- **💬 WhatsApp Share** — Send quotes directly via WhatsApp
- **🌑 Dark 3D UI** — Premium Navy + Orange theme with 3D animations

## Tech Stack

- Pure HTML + CSS + JS (no framework)
- localStorage for offline data storage
- No internet required to use

## How to Build APK (Android)

### Using Acode + GitHub + WebAPK / PWABuilder

1. Push this repo to GitHub from Acode
2. Enable GitHub Pages (Settings → Pages → main branch)
3. Visit [pwabuilder.com](https://pwabuilder.com)
4. Enter your GitHub Pages URL
5. Download Android APK package
6. Install directly on Android!

### OR use Capacitor (advanced)
```bash
npm install @capacitor/core @capacitor/cli
npx cap init
npx cap add android
npx cap sync
npx cap open android
```

## File Structure

```
rr-app/
├── index.html          ← Full SPA (all pages)
├── css/
│   └── style.css       ← Premium 3D dark theme
├── js/
│   └── app.js          ← All logic + localStorage
└── README.md
```

## Company Info

**M/S R.R. Erectors**  
Meerut, Uttar Pradesh  
GSTN: 09AOLPA2418P1ZO  
📞 +91 96341 19193 (Nawazish Siddiqui)  
📞 +91 94110 68202 (Rashid Ali)
