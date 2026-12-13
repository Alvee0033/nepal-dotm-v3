# Nepal license demo

This is a standalone, clearly marked demonstration of a license search page, result page, admin panel, and two-page card preview. It is not connected to the Nepal government or any official license database. Records are entered into a local SQLite database and must be treated as demonstration data.

The earlier local Nepal project was found at `/home/alvee/Desktop/nepal`. Its insecure admin login and stored records were not copied. The new admin uses scrypt password hashes and server-side sessions.

## Run

```bash
npm install
ADMIN_USERNAME=admin ADMIN_PASSWORD='your-unique-password-at-least-12-characters' npm run setup-admin
npm run dev
```

To create or rotate the local admin password, run:

```bash
ADMIN_USERNAME=admin ADMIN_PASSWORD='your-unique-password-at-least-12-characters' npm run setup-admin
```

Open `http://localhost:3007` for search and `http://localhost:3007/admin` for the admin panel. Create a synthetic record in the admin panel. Its result page and two-page card preview appear in the record list. The QR on the card's second page links to its result page.

The admin form shows a live front/back preview while you type. It supports portrait and holder-signature image uploads (PNG, JPG, or WebP under 1 MB each), plus license office, citizenship number, contact number, and issued-by fields. Saved records can be edited or deleted from the list. Open **Preview / download / QR** to download each demo card side as a PNG, download the QR as a PNG, or print/save the two-page preview as a PDF. The QR is at the top right of the back. The generated card is a clearly nonofficial training sample and is not a valid credential.

Existing local databases gain the new optional fields automatically when the app starts.

For phone scanning, set `PUBLIC_BASE_URL` in `.env.local` to a URL the phone can reach. The default `localhost` QR only works on the same computer. The SQLite file is `data/nepal3.sqlite` by default and is excluded from version control. Reference screenshots are in `screenshots/`.

The original site reference screenshots are preserved in `screenshots/`. With the app running, use `python3 scripts/selenium_smoke.py` to check the public form UI. Set `DEMO_LICENSE` and `DEMO_DOB` to an existing synthetic record to test the result page. Set `ADMIN_PASSWORD` and run `npm run test:api` to check authentication, validation, create, search, update, and delete.
