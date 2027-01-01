# My SMS Gateway — Free Hosting Starter

This is a **starter source project**, not a prebuilt APK or a deployed service.

## Architecture
- Cloudflare Worker: API
- Cloudflare D1: database
- Cloudflare Pages: dashboard (static files in `web/`)
- Android: Kotlin receiver app (personal/sideload use)

## Important security notes
- Only install the receiver on phones you own or have explicit permission to manage.
- The app syncs **new incoming SMS only**; it does not read the phone's old inbox.
- SMS may contain bank alerts and OTPs. Treat the dashboard password and device tokens like passwords.
- Use a long random `ADMIN_PASSWORD` and `DEVICE_PAIRING_CODE`.
- Never publish `wrangler.toml` containing real secrets.
- This starter stores SMS bodies in D1. For production, add application-level encryption and a retention/deletion policy before using it for sensitive messages.
- Do not use this to collect messages from someone else's phone without their informed consent.

## 1. Create Cloudflare resources
1. Create a Cloudflare account.
2. Install Wrangler: `npm install -g wrangler`
3. From `worker/`, run `wrangler login`.
4. Create a D1 database: `wrangler d1 create sms-gateway-db`.
5. Copy the returned database ID into `worker/wrangler.toml`.
6. Run the schema: `wrangler d1 execute sms-gateway-db --file=./schema.sql`.
7. Set secrets:
   - `wrangler secret put ADMIN_PASSWORD`
   - `wrangler secret put DEVICE_PAIRING_CODE`
   - `wrangler secret put JWT_SECRET` (use a long random value)
8. Deploy: `wrangler deploy`.

## 2. Publish dashboard
1. Deploy the `web/` folder to Cloudflare Pages (Direct Upload or connect a Git repository).
2. In `web/app.js`, set `API_BASE` to your deployed Worker URL.
3. Re-deploy Pages.
4. Open the Pages URL in Chrome and log in with `ADMIN_PASSWORD`.

## 3. Android app
Open `android/` in Android Studio.
- Set the API URL in `Config.kt`.
- Build and install the debug APK on each authorized Android phone.
- On each phone, grant SMS permission, enter a unique device name and the pairing code.
- Keep mobile data enabled. Exempt the app from battery optimization if the phone aggressively stops background work.

## 4. Current MVP limitations
- New incoming SMS only; no historical SMS import.
- No outgoing SMS feature.
- Dashboard is a simple device selector and message list.
- No push notifications yet; refresh the dashboard to fetch new messages.
- Free-tier quotas and platform policies can change.
- Android manufacturers may restrict background delivery; test each model.

## 5. Android permission
The app requests `RECEIVE_SMS`. Android may show a sensitive permission warning. This is expected for a personal app installed directly. Google Play distribution has additional SMS-permission policy requirements.
