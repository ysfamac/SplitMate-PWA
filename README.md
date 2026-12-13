# SplitMate-PWA

# 💸 OrtakHesap (Smart Group Expense & Debt Splitter PWA)

**OrtakHesap** is a lightweight, offline-first **Progressive Web App (PWA)** designed to eliminate the friction of splitting shared group expenses (groceries, dining, trips) and settling debts with the minimum number of bank transfers.

🔗 **Live App / Demo:** [https://ysfamac.github.io/SplitMate-PWA/](https://ysfamac.github.io/SplitMate-PWA/)

---

## 🎯 Problem & Motivation
When friends split multiple bills—such as supermarket receipts containing both personal items and shared snacks, or meals paid by multiple people—calculating exact balances and avoiding redundant back-and-forth IBAN transfers becomes tedious. **OrtakHesap** solves this with a mobile-first interface and a greedy debt-simplification engine.

## ✨ Key Features
* **Minimum Transfer Algorithm ($O(N \log N)$):** Uses a Greedy net-balance matching algorithm to minimize the total number of money transfers required to settle all group debts.
* **Hybrid Receipt Splitting ("Ekstraları Düş + Kalanı Böl"):** Deducts personal extra items from a single receipt and splits only the remaining shared amount equally among selected participants.
* **Multi-Payer & Custom Split Support:** Handles bills paid partially by multiple people (e.g., cash + card) as well as exact custom amounts per person.
* **Smart Rounding Options:** Rounds final transfer amounts to the nearest `1 ₺`, `5 ₺`, or `10 ₺` for practical mobile banking transfers while displaying the exact unrounded figures for transparency.
* **Offline-First PWA:** Installable on both iOS and Android home screens with full offline support via Service Workers and `localStorage` persistence.
* **One-Click WhatsApp Summary:** Generates a clean, formatted summary of all receipts and final transfers ready to paste into group chats.

## 🧠 How the Algorithm Works
1. **Net Balance Calculation ($O(E + N)$):** Iterates through all expenses to compute each participant's net balance (`Total Paid - Total Consumed`).
2. **Partitioning:** Separates participants into **Debtors** (negative balance) and **Creditors** (positive balance).
3. **Greedy Settlement ($O(N \log N)$):** Sorts both lists and iteratively matches the largest debtor with the largest creditor, settling $\min(|\text{debt}|, \text{credit})$ until all balances reach zero.

## 🛠️ Tech Stack
* **Frontend:** HTML5, Modern CSS3 (Responsive Dark UI), Vanilla JavaScript (ES6+)
* **PWA & Storage:** Web App Manifest, Service Worker API (Cache-First Strategy), LocalStorage API
* **Hosting:** GitHub Pages

## 📱 Installation (Mobile App)
1. Open the [Live Demo](https://ysfamac.github.io/SplitMate-PWA/) on your mobile browser (Chrome on Android or Safari on iOS).
2. Tap **Add to Home Screen** from the browser menu.
3. Launch **OrtakHesap** directly from your home screen—works offline!

---

Developed by **Yusuf Amaç** — *Computer Engineering Student @ Pamukkale University*
