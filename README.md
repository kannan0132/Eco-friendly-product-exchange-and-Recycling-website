# EcoLoop — Eco-Friendly Product Exchange & Recycling Platform

A full-stack React + Firebase web application for swapping eco-friendly products, exploring recycling guidelines, scheduling waste pickups, and moderating community activity via an Admin Dashboard.

## Features Implemented
1. **Project Setup & Navigation**: React + Vite, React Router v7, responsive navigation bar with mobile drawer, and eco-themed landing page.
2. **Firebase Configuration**: Ready-to-use `src/firebase/config.js`, `firestore.rules`, `storage.rules`, `firebase.json`, and `.env.example`. Includes an automatic **Demo Mode** (`localStorage` fallback) when `.env` is not configured so all modules can be tested immediately.
3. **User Module**: Registration, Login, Logout, User Dashboard, Profile Management, and Role-Based Access (`user` vs `admin`).
4. **Product Listing Module**: Upload form with image file upload (Firebase Storage / Data URL preview), Firestore persistence, product grid, keyword search, and category/condition/availability filters.
5. **Product Exchange Module**: Send exchange proposals, view Received/Sent requests, Accept/Reject/Mark Completed actions, and Exchange History tab.
6. **Recycling Information Module**: Searchable recycling categories, preparation steps, what-to-avoid warnings, impact notes, and a doorstep Pickup Request form.
7. **Admin Module**: Admin-only dashboard to manage users (roles/delete), products, exchange requests, pickup statuses, and recycling guidelines.

## Running Locally
```bash
npm install
npm run dev
```

## Connecting Real Firebase & Deploying (Phase 2 & Phase 8)
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Authentication** (Email/Password), **Firestore Database**, and **Storage**.
3. Copy `.env.example` to `.env` and fill in your Firebase Web App credentials.
4. Deploy rules and hosting:
```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # select your project, public dir: dist, SPA: Yes
npm run build
firebase deploy
```
