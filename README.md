# ShopNest

A simple electronics store for CodeAlpha Full Stack Development, Task 1. Customers can browse 45 sample products across six categories, search, filter by category, compare prices, add items to a cart and place a demo order after signing in.

The app uses HTML, CSS and browser JavaScript, with Express, SQLite, bcryptjs and express-session. Prices are in Indian rupees. Photos are AI-generated product illustrations. Product names, specifications and prices are fictional.

## Updating an existing 9-product store

1. VS Code terminal mein **Ctrl+C** se server band karo. Agar files mein apne edits kiye hain toh pehle unka backup lo.
2. ZIP alag folder mein extract karo. Uske andar se `database.js`, `public`, `test` aur `README.md` apne existing project ke main folder mein copy karo. Windows mein same naam ki files replace karo. Purani `shopnest.db` aur `node_modules` ko wahin rehne do.
3. Usi project mein `node server.js` chalao. [ShopNest](http://127.0.0.1:3000/) par **Ctrl+F5** dabao. **Shop all** ke paas **45** dikhega. Server restart ke baad zarurat ho toh dobara sign in karo.

The 36 new products use IDs 10 through 45. Startup inserts missing products only. The original nine IDs, saved accounts, order data and browser cart keys stay the same. A filter or search updates the count. Select **All** and clear the search to show the full selection.

| Category | Products |
|---|---:|
| Audio | 9 |
| Desk | 9 |
| Cameras | 8 |
| Gaming | 8 |
| Mobile | 6 |
| Wearables | 5 |

## Run in VS Code

Use Node.js 22 or newer. This project was tested on Node.js 24.

1. Extract the ZIP. In VS Code, select **File → Open Folder** and open the folder containing both `server.js` and `package.json`.
2. Open **Terminal → New Terminal** and run these commands, one at a time.

```sh
node -v
npm install
node server.js
```

3. Visit [ShopNest](http://127.0.0.1:3000/) in your browser. Keep the terminal running. The Express server serves the website and its API together.
4. Stop the server with **Ctrl+C**. You can also use `npm start` to launch or `npm run dev` to restart when a source file changes.

## Step by step in Hinglish

Agar tumne khud files create kar li hain, toh ZIP ko alag jagah extract karke reference ki tarah use kar sakte ho. Apne folder ki existing files mein koi kaam kiya ho toh uski copy pehle rakh lo.

### Step 5 · Folder check

VS Code mein `public` ke left wala arrow click karke folder band karo. Agar `database.js`, `server.js` aur `package.json` abhi bhi dikh rahe hain, toh ye teenon sahi jagah hain. Backend ka code sirf project ke main folder mein rakho. `public` ke andar koi extra `server.js` hai toh uska content dekh lo. Khaali ho toh usko hata sakte ho.

### Step 6 · Database aur server

1. ZIP se pehle `database.js` ka code apni same naam ki file mein copy karo aur **Ctrl+S** dabao. Ye products, users, orders aur order_items tables banati hai.
2. Ab ZIP ki `server.js` ka code apni main folder wali `server.js` mein paste aur save karo. Isme Express routes hain. Har route browser ki ek request ka jawab deta hai.
3. Agar tumne Step 4 mein packages install kar liye the, seedha `node server.js` chalao. Koi package missing ho toh `npm install express better-sqlite3 bcryptjs express-session` chalao aur server dobara start karo.
4. [Products API](http://127.0.0.1:3000/api/products) open karo. Browser mein 45 products ka JSON dikhega. Pehle product ka naam **Loop Mini** hai. Sirf isi ko dekhne ke liye [product 1](http://127.0.0.1:3000/api/products/1) kholo.
5. Main folder mein `shopnest.db` automatically banegi. Frontend abhi khaali hai toh home page blank ho sakta hai. API result se hi backend verify karo.

### Step 7 · Website

1. ZIP ke `public` folder mein se 6 HTML files, `style.css`, `script.js` aur poora `assets` folder apne `public` ke andar rakho. Dhyan rahe ki `public/public` na ban jaaye.
2. [Home page](http://127.0.0.1:3000/) kholo. Live Server ya HTML file ko double click karne se Express API nahi chalegi.
3. `index.html` par products dikhte hain. `product.html` par details aur quantity milti hai. `cart.html` se checkout hota hai. Login aur registration ke baad `orders.html` par history milti hai.
4. `script.js` browser se API call karti hai. Product prices server SQLite se padhta hai. Isi liye browser se total change karne par bhi order ka price sahi rehta hai.

### Step 8 · Demo test

1. **Shop now** se Cloud One kholo. Quantity 2 karo aur **Add to cart** dabao. Cart total **₹11,998** hona chahiye. Quantity wapas 1 karoge toh total **₹5,999** hoga.
2. **Sign in to checkout → Create an account** select karo. Sample email `demo@example.com` aur ek naya, sirf demo ke liye bana hua password use karo. Kam se kam 8 characters rakho.
3. Address ke liye `12 Demo Road, Mumbai` aur PIN ke liye `400001` daalo. **Place order** ke baad confirmation aur order number dikhega.
4. Sign out karke usi account se login karo. **My orders** kholo. Order wahan saved hona chahiye.

### Step 9 · Project check

ZIP mein test file aur scripts bhi hain. Agar existing project mein manually copy kar rahe ho, `test` folder aur `.gitignore` bhi dekh lena. Test folder copy karne ke baad `node --test` run kar sakte ho. ZIP wale project mein `npm test` bhi chalega.

GitHub par source code rakhne se pehle confirm karo ki `node_modules`, database aur personal data commit nahi ho rahe. Project ka naam `CodeAlpha_ShopNest` rakh sakte ho. Demo recording ke liye sample data hi use karo.

## API reference

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/products | List the catalogue |
| GET | /api/products/1 | Fetch a product by its ID |
| POST | /api/register | Create a user with name, email and password and sign in |
| POST | /api/login | Sign in with email and password |
| GET | /api/me | Return the current user or null |
| POST | /api/logout | Destroy the session |
| POST | /api/orders | Save a signed-in user's order with address, PIN and item quantities |
| GET | /api/orders | Return the signed-in user's own history |

## Troubleshooting

- **npm.ps1 cannot be loaded** — In VS Code, choose **Terminal → New Terminal → Command Prompt** or run `npm.cmd install` in PowerShell.
- **Cannot find module** — Check that the current folder contains `package.json` and run `npm install`.
- **EADDRINUSE** — Stop the earlier server with Ctrl+C. Alternatively, in PowerShell run `$env:PORT = "3001"`, then `node server.js` and visit [port 3001](http://127.0.0.1:3001/).
- **Missing product photos** — Check that `public/assets` contains `products.png` and `products-2.png` through `products-5.png`.
- **Login expired after restart** — Sign in again with the same demo account. The database preserves the account and orders.

## Scope and tests

This local learning project binds to the loopback interface. It simulates cash on delivery. No real payments, emails, or shipments are processed. Use fictitious addresses and a demo-only password. Sessions live in server memory and carts are stored in the browser. The app is intended for local demonstrations. A public deployment needs production session storage, HTTPS, appropriate abuse protections and a review of privacy and security controls.

Run `npm test` to exercise the backend against a temporary in-memory database. Checks include product details, private files, registration, login, logout, quantity validation, server-side totals and account isolation.

Bricolage Grotesque and DM Sans are bundled locally with their license texts under `public/assets`.
