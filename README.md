# Awadh Swasthya Clinic & Medical Store — UP Compliant Public Website

A zero-login, bilingual (**English / हिन्दी**), mobile-first public website template built specifically for a **medical clinic (OPD) and attached medical store / hospital pharmacy in Uttar Pradesh**, aligned with:

1. **UP FSDA Circular No. `FSDA/OC/2026-27/3208`** (Mandatory Public Pharmacy Website & Counter QR Code)
2. **Uttar Pradesh Clinical Establishments (Registration & Regulation) Rules, 2016** (Section 28 Fee Display, CMO Registration & Minimum Standards)
3. **Drugs and Cosmetics Act, 1940** (Schedule H/H1/X Dispensing Controls, Cold Chain Storage 2°C–8°C, Itemized GST Billing)
4. **UPPCB Bio-Medical Waste Management Rules** (4-Bin Segregation & CBWTF Authorization)

> **Important:** All names, licence numbers, registration IDs, batch numbers, prices, and photos included out of the box are **SAMPLE PLACEHOLDERS**. Replace them with your real verified clinic & pharmacy details before publishing live.

---

## Features & Compliance Checklist Included

| Requirement | Law / Directive | Where in Portal |
|---|---|---|
| Open public website with **no login, OTP, or app install** | UP FSDA `FSDA/OC/2026-27/3208` | Entire site loads openly |
| Legal firm name, premises address & **Drug Licences (Form 20 / 21)** with validity | UP FSDA `FSDA/OC/2026-27/3208` | Hero Live Verification + `#licences` |
| **Licence holder / proprietor** name, address, phone & photo slot | UP FSDA `FSDA/OC/2026-27/3208` | `#licences` |
| **UPPC Registered Pharmacist** name, qualification, reg. no., photo & 24×7 shift roster | UP FSDA `FSDA/OC/2026-27/3208` | Hero + `#licences` |
| **Weekly medicine stock list** with "Last Updated" timestamp & 7-day compliance alert | UP FSDA `FSDA/OC/2026-27/3208` | `#stock` |
| **Hospital/Clinic Pharmacy Pricing:** Manufacturer, Brand, Generic Salt, **PTR**, **PTC**, **MRP**, Margin % & Savings | UP FSDA `FSDA/OC/2026-27/3208` | `#stock` (desktop table + mobile cards) |
| **Scannable Billing Counter QR Code** & printable **A4 Counter Standee** (100% offline pure JS generator) | UP FSDA `FSDA/OC/2026-27/3208` | `#qr-standee` |
| **CMO District Registering Authority** registration display | UP CEA Rules, 2016 | Hero + `#licences` |
| **Doctors & UPMC Registration Numbers** with live OPD shift status | UP CEA / UPMC | `#doctors` |
| **Conspicuous OPD, Procedure & Diagnostic Fee Schedule** | CEA Section 28 | `#doctors` |
| **Cold Chain (2°C–8°C) 7-day log**, Schedule H/H1 notice, GST billing & **UPPCB 4-bin BMW protocol** | D&C Act / UPPCB | `#safety` |
| **Bilingual EN / हिन्दी** instant switcher | Patient accessibility | Top header + print standee |
| **Grievance Redressal** & official UP FSDA / CMO contacts | Transparency rules | `#grievance` & footer |

---

## Project Structure

```text
Medical/
├── index.html          # Complete public transparency portal + print standee
├── css/styles.css      # Responsive healthcare design system + A4 print styles
├── js/
│   ├── qrcode.js       # 100% offline pure-JS ISO/IEC 18004 QR generator (V1–V10)
│   ├── i18n.js         # English & Hindi translation dictionary
│   ├── data.js         # Editable clinic, licence, staff, fees & stock dataset
│   └── app.js          # Filtering, sorting, live shifts, CSV import/export, editor
├── sample-stock.csv    # Ready-to-use CSV template for weekly medicine updates
└── README.md           # This compliance & deployment guide
```

---

## How to Customize With Your Real Clinic & Store Details

1. Open `index.html` in any modern browser (Chrome, Edge, Safari, Firefox) — **no build tools or server required**.
2. Click **"Edit / Update Data"** in the top-right header (note: this editor does **not** block any public data).
3. Update:
   - **Clinic & Licences tab:** Legal name (EN/HI), address, phones, GSTIN, Form 20/21 Drug Licence numbers & expiry dates, CMO Reg. No., UPPCB Bio-Medical Waste Authorization, and your final live website URL. Uncheck *"Sample"* / check **"Mark as Live Verified Clinic Data"** to hide the yellow sample banner.
   - **Staff & Photos tab:** Proprietor name/phone/photo, UPPC Pharmacist details & passport photos, UPMC Doctor details, fees & photos (photos are auto-resized in-browser).
   - **Stock & CSV tab:** Upload a CSV file matching `sample-stock.csv` (automatically refreshes the weekly timestamp!) or add/remove individual medicines.
   - **Cold Chain tab:** Append morning/evening 2°C–8°C refrigerator temperature readings.
4. Click **"Save Changes Locally"** to preview immediately.
5. Click **"Export data.js"** and **replace `js/data.js`** in this folder with the downloaded file so every visitor on the internet sees your updated data permanently!

---

## Free Public Hosting (Required for Smartphone QR Scanning)

For the billing counter QR code to open on customers' and Drug Inspectors' phones, host this folder on any HTTPS static host (no login barrier!):

- **Netlify Drop:** Drag and drop the `Medical` folder at `https://app.netlify.com/drop` → get a free HTTPS URL like `https://your-clinic-store.netlify.app`.
- **GitHub Pages / Cloudflare Pages / Vercel:** Push the folder to a repository and deploy directly as a static site (no build command needed).

After deploying:
1. Paste your live HTTPS URL into **"Public Website URL encoded in QR Code"** inside `#qr-standee`.
2. Click **"Print A4 Counter Standee"** and place the printout in a clear acrylic standee at your **billing / cash counter**.
3. Test-scan it with your own smartphone camera.

---

## Weekly Compliance Routine (Takes ~2 Minutes)

1. Export your current medicine inventory CSV from your billing/ERP software matching `sample-stock.csv` columns:
   `Brand,GenericSalt,Manufacturer,Category,Schedule,Pack,Batch,Expiry,PTR,PTC,MRP,Qty,Status,ColdChain,GenericAvailable`
2. Import the CSV via **"Edit / Update Data → Stock & CSV"** (this updates the **Last Updated** timestamp).
3. Click **"Export data.js"**, replace `js/data.js`, and re-upload/push to your host.

---

## Official Uttar Pradesh Regulatory Portals

- **UP FSDA Main Website:** https://fsdaup.gov.in
- **UP Drug Licensing (SUDHAA):** https://www.upfsda.org
- **National Drug Licensing (ONDLS):** https://statedrugs.gov.in
- **UP Pharmacy Council (UPPC):** https://uppc.in
- **UP FSDA Toll-Free Helpline:** `1800-180-5533` (Mon–Fri, 10:00 AM – 6:00 PM)

*Disclaimer: This template is designed to help clinics and medical stores fulfill UP transparency requirements cleanly. Always verify your exact local disclosure format with your district Drug Inspector (UP FSDA) and Chief Medical Officer (CMO) office.*
