# Haseelah (حصيلة) — Official Landing Website

Sleek, production-grade, zero-dependency static landing website for the **Haseelah (حصيلة)** Islamic educational mobile application. Fully bilingual (Arabic RTL default with instant English LTR toggle) and audit-ready for Google Cloud Verification & YouTube API Services compliance..

---

## 📁 Clean Modular Structure

```text
website/
├── index.html           # Main Landing Page (Hero, Features, Showcase, Sheikh Hub, Footer)
├── privacy.html         # Google & YouTube API Compliant Privacy Policy (AR + EN)
├── terms.html           # Terms of Service (AR + EN with YouTube ToS Link)
├── vercel.json          # Vercel Deployment Configuration (cleanUrls, Security Headers)
├── css/
│   └── style.css        # Responsive Design System (Emerald #1C5D42, Cairo, Glassmorphism)
├── js/
│   └── main.js          # Bilingual Engine (AR/EN), Interactive Showcase, Mobile Menu
└── img/
    ├── logo.svg         # High-resolution vector brand crest
    └── app-icon.png     # Official mobile application icon & favicon
```

---

## 🚀 Instant Deployment on Vercel (Zero-Config)

### Method 1: Via Vercel Web Dashboard (Recommended)
1. Import your Git repository into **[Vercel Dashboard](https://vercel.com/new)**.
2. In the **Root Directory** setting, set it to: `website`.
3. Framework Preset: **Other** (Static HTML).
4. Click **Deploy**. Your website will be live in ~5 seconds with automated SSL!

### Method 2: Via Vercel CLI
From your terminal:
```bash
cd website
vercel --prod
```

---

## 🛡️ Google Cloud & YouTube API Compliance Highlights
- **Direct YouTube Disclosure**: Explicitly discloses that YouTube API Services are used solely for verified scholars to upload lectures and render educational video embeds.
- **Mandatory Compliance Links Included**:
  - [Google Privacy Policy](https://policies.google.com/privacy)
  - [YouTube Terms of Service](https://www.youtube.com/t/terms)
  - [Google Security Settings / Permissions Revoke](https://myaccount.google.com/permissions)
- **Google API Services User Data Policy (Limited Use Disclosure)**: Full verbatim compliance statement confirming no selling, ad targeting, or AI model training using user data.
- **Reviewer View**: Direct language switcher pills on `privacy.html` and `terms.html` allowing Google review teams to inspect English policy text immediately.
- **Data Deletion Process**: Direct instructions and developer contact: `faesslmahmmd2017@gmail.com`.
