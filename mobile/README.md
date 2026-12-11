# Maktaba Mobile · مكتبة

> **TD-TP 5 — Full-stack e-commerce mobile app with React Native**
> Module WAMD · ENSTA · SS/IA, first semester 2026

| | |
|---|---|
| **Student** | AMEDJKOUH Darine |
| **App** | Maktaba: mobile version of the online bookshop from TD-TP 2–4 |
| **Backend** | the same Node.js / Express API and MongoDB database as the website ([`../server`](../server)) |

| Products | Product details | Cart |
|---|---|---|
| ![Products](screenshots/1-products.png) | ![Details](screenshots/2-product-details.png) | ![Cart](screenshots/3-cart.png) |

---

## 1. Application description

**Maktaba Mobile** is the mobile version of the Maktaba bookshop (Algerian and world
literature). It runs on Android and iPhone with Expo, and uses **the same backend, API endpoints,
JWT authentication and MongoDB database** as the website. No new backend or database was created.

Users can browse the books stored in MongoDB, search and filter them, open a book's details,
fill a cart, create an account or sign in, and check out. Checkout is a demo confirmation, as on
the website.

```
React Native app (Expo)  ──fetch + JWT──▶  Express REST API (../server)  ──Mongoose──▶  MongoDB
React website (../src)   ──────────────▶  (same API, same database)
```

## 2. Technologies used

| Technology | Purpose |
|---|---|
| **React Native 0.88** + **React 19** | Mobile user interface |
| **Expo SDK 58** | Project setup, development server, running on a phone |
| **Expo Go** | Running the app on a smartphone without building it |
| **Expo Router** | Navigation between screens (tabs + stack), one file per screen |
| **Fetch API** | HTTP requests to the REST API (JSON) |
| **React Context + useReducer** | Shared state: logged-in user and cart |
| **expo-secure-store** | Keeps the JWT encrypted on the phone |
| **@expo/vector-icons** (Ionicons) | Icons |
| **Node.js / Express / MongoDB** | The existing backend from TD-TP 3–4 |
| **ESLint** (`eslint-config-expo`) | Code quality |

## 3. API used

The app calls the REST API of the [`server/`](../server) folder (documented in
[server/README.md](../server/README.md)):

| Method | Endpoint | Used for | Access |
|---|---|---|---|
| GET | `/api/products` | Products screen: the list of books | Public |
| GET | `/api/products/:id` | Product details screen | Public |
| POST | `/api/auth/register` | Creating an account | Public |
| POST | `/api/auth/login` | Signing in: returns the **JWT** | Public |
| GET | `/api/auth/me` | Account screen and checkout: checks the JWT and returns the user | **JWT required** |

Protected requests send the header `Authorization: Bearer <token>`. The only backend change for
this lab is the small `GET /api/auth/me` route, added to the existing API.

**Address of the API.** On a phone, `localhost` means the phone itself, so the app uses the
computer's IP address. Expo already knows it, because it's the address the app was loaded from,
so nothing needs to be configured (`src/api.js`). To use another server, create `mobile/.env`
with `EXPO_PUBLIC_API_URL=http://<ip>:3000/api`.

## 4. Main features

| Screen | Features |
|---|---|
| **Products** (tab) | Books loaded from MongoDB, search by title or author, category filters, pull down to refresh, “add to cart” button |
| **Product details** | Opened by tapping a book: cover, rating, price, description, details (year, pages, language, stock), “Add to cart” |
| **Cart** (tab) | Quantities (+ / −), total, remove, number of books shown as a badge on the tab |
| **Account** (tab) | Sign in / create an account. When signed in: profile loaded with the JWT, sign out |
| **Checkout** | Requires signing in. The JWT is checked by the server before the (demo) order is confirmed |

**Loading and errors**
- A loading indicator is shown while waiting for the API.
- **Network error** (API stopped, wrong Wi-Fi, no answer after 10 s): a clear message and a
  **Try again** button.
- **API errors** are shown as returned by the server: “Invalid email or password”, “Email already
  registered”, “Too many login attempts…”, “Product not found”.
- **Expired or invalid token** (401): the user is signed out automatically.
- The login is kept after closing the app (secure storage) and forgotten when the token expires.

## 5. Project structure

```
mobile/
├── app.json                    # Expo configuration (name, icon, scheme, plugins)
├── package.json                # "main": "expo-router/entry"
└── src/
    ├── app/                    # Screens (Expo Router: one file = one screen)
    │   ├── _layout.js          # Root: providers + Stack (tabs, product details)
    │   ├── (tabs)/
    │   │   ├── _layout.js      # Bottom tabs: Shop, Cart (badge), Account
    │   │   ├── index.js        # Products screen
    │   │   ├── cart.js         # Cart screen + checkout
    │   │   └── account.js      # Login / register form, or profile
    │   └── product/[id].js     # Product details screen (/product/<id>)
    ├── components/             # Reusable components
    │   ├── BookCover.js        # Book cover drawn from the colors stored in MongoDB
    │   ├── ProductCard.js      # One book in the list
    │   ├── Button.js           # Primary / ghost button with loading spinner
    │   ├── QuantityStepper.js  # − quantity +
    │   └── StateView.js        # Loading, ErrorView (Try again), EmptyState
    ├── context/
    │   ├── AuthContext.js      # Logged-in user + JWT, login / register / logout
    │   └── CartContext.js      # Cart reducer (add, increase, decrease, remove, clear)
    ├── api.js                  # All HTTP requests (fetch, JWT header, errors, timeout)
    ├── storage.js              # Saves the login with expo-secure-store
    ├── theme.js                # Colors (same as the website)
    └── utils/format.js         # 1200 → "1 200 DA"
```

## 6. Running the application

Requirements: **Node.js 20+**, and a phone with the **Expo Go** app (Play Store / App Store),
**on the same Wi-Fi as the computer**. (An Android emulator from Android Studio also works.)

```bash
# 1. Start the backend (first time: cd server && npm install && cp .env.example .env)
cd server
npm run dev                # → API on http://localhost:3000

# 2. In a second terminal, start the mobile app
cd mobile
npm install
npx expo start             # shows a QR code
```

3. **Android:** open Expo Go and scan the QR code. **iPhone:** scan it with the Camera app.
4. The app opens on the Products screen with the 20 books from MongoDB.

**If the books do not load:**
- Check that the phone and the computer are on the **same Wi-Fi**.
- Check that the API is running (`http://<computer-ip>:3000/api/products` in the phone's browser).
- On macOS, allow incoming connections for Node if the firewall asks.

Other commands: `npm run lint` (ESLint), `npx expo-doctor` (checks the project),
`npm run web` (preview in a browser).

## 7. Testing

Tested on the API from `server/` with the checks of the lab:

| Check | Result |
|---|---|
| Products are loaded from the API | 20 books from MongoDB |
| Product information is displayed correctly | Title, author, category, year, rating, price, old price |
| Product selection works | Tapping a book opens its details (`GET /api/products/:id`) |
| Navigation works | Tabs (Shop / Cart / Account) + details screen with a back button |
| Loading state | Spinner + “Loading the books…” |
| API errors are handled | Wrong password, existing email, server stopped → messages + Try again |
| Usable on a mobile screen | Designed for phones (safe areas, keyboard, large touch targets) |

### Screenshots

| | | |
|---|---|---|
| ![Products](screenshots/1-products.png) Product list | ![Details](screenshots/2-product-details.png) Product details | ![Cart](screenshots/3-cart.png) Cart |
| ![Login error](screenshots/4-login-error.png) Login error from the API | ![Profile](screenshots/5-profile.png) Profile (JWT) | ![Checkout](screenshots/6-checkout.png) Checkout |
| ![Network error](screenshots/7-network-error.png) API not reachable | | |
