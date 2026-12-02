# THE HOME EDIT – setup (about 20 minutes, all free)

## 1. Firebase project
1. Go to https://console.firebase.google.com and create a project (disable Google Analytics).
2. **Build > Firestore Database > Create database** (production mode, region asia-south1 / Mumbai).
3. **Build > Authentication > Get started > Email/Password > Enable.** Then **Users > Add user** with your email and a strong password (this is your admin login).
4. Copy that user's **User UID** and paste it into `firestore.rules` in place of `PASTE_ADMIN_UID_HERE`.
5. In Firestore, open the **Rules** tab, paste the full contents of `firestore.rules`, and **Publish**.
6. **Project settings (gear icon) > Your apps > Web (</>)** > register an app. Copy the config values into `config.js`.

## 2. Photos
Put product photographs in a lowercase `images/` folder at the repository root. Name each image with its product ID, for example `P001.jpeg`, `P008.jpg`, `P023.png`. The site tries `.jpeg`, `.jpg`, `.png`, then `.webp` for each product ID. GitHub Pages paths are case-sensitive: use exactly `images/P001.jpeg`, not `Images/P001.jpeg` or `images/p001.jpeg`. Missing photos show a neutral "Photo coming soon" tile.

## 3. Website story and product information
- The homepage explains that 242 was the owners’ first government-allotted home together after their marriage in 2024, and that the sale is due to overseas relocation following Indian Navy retirement.
- Most household purchases were made while setting up the home in 2024; individual product purchase dates remain visible and should be checked against invoices. Do not change individual dates to 2024 unless verified.
- Product condition is described as seller-reported; buyers are encouraged to inspect each item.

## 4. GitHub Pages
1. Create a new public GitHub repository and upload every file in this folder (keep `images/` as a folder).
2. **Settings > Pages > Deploy from a branch > main / (root)**. Your site appears at `https://<your-username>.github.io/<repo-name>/`.
3. Admin page: the same address plus `/admin.html` (not linked from the shop). Sign in with the account from step 1.
4. In Firebase **Authentication > Settings > Authorized domains**, add `<your-username>.github.io`.

## Using it
- Visitors browse, open a product and submit name, phone, optional email and bid. They cannot read anyone's bids.
- In admin you can change asking prices and status, see every bid, and press **Sell** (marks the product Sold and the bid Accepted), **Reserve**, or **Reject**.
- Before sharing the link, submit a test bid and check it appears in admin.

## Notes
- Edit `products.js` to change product details or add products (new IDs, e.g. P026).
- Bid contact details are visible only to your admin account. Do not publish the Firebase admin password or UID mapping elsewhere. The web config in `config.js` is not secret; the rules protect the data.
- Anyone can submit bids, so occasional spam is possible; you can reject bids. To limit abuse later, enable Firebase App Check.
- Your seller minimum price is not stored anywhere on the site.
