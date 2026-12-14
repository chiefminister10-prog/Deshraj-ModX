Software Support public source extraction
=========================================

Source URL: https://softwaresupport.vercel.app/
Extracted: 2026-12-13

Included public files:
- index.html — rendered homepage source, including inline CSS and JavaScript
- manifest.webmanifest — public web app manifest
- sw.js — public service worker
- robots.txt — public crawler instructions
- sitemap.xml — public sitemap

Notes:
- External assets referenced by the page (Google Fonts, YouTube, WhatsApp, etc.) are not copied.
- This is the browser-visible/public source only. Vercel server-side functions, databases,
  environment variables, build configuration, and private repository source are not exposed
  by the public deployment.
