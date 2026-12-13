# Motion Labs website

Full site plus a working backend. No dependencies: Node 22+ only.

```bash
node server.js
```

Open http://localhost:3000 (set `PORT` to change it). Data lives in `data.db` (SQLite, built into Node).

## Pages
Home, Create (Video, Image, Image to Video, Talking Avatars, Lipsync, Motion Control, Relight + Upscale), Ads Studio, Presets, Community, Models, Studios, Pricing, Library, Account, API and MCP, Enterprise, Learn, Log in, Sign up.

## Backend
- Email sign up and log in (scrypt hashed passwords, HttpOnly session cookie). 120 free credits on sign up.
- Credits ledger: every charge, refund, plan and top up is recorded. Failed takes are refunded automatically.
- Generations: queued, rendering with progress, then done. Library, delete, download, share to community, recreate, Human Finish requests.
- Ads Studio: paste a product link, get 4, 8 or 12 ads with hooks and formats.
- Community: filters, trending or new, likes, recreate.
- Plans and top ups, API keys, public API at `/v1/generations`, enterprise contact form.

## What is simulated until you add keys
- Video and image rendering returns sample clips (Mixkit, free licence) matched to the prompt. Swap `createJobs` and `jobView` in `server.js` for real model provider calls.
- Checkout adds the plan straight away. Swap `/api/billing/checkout` for a payment provider.
- Google and Apple sign-in buttons need OAuth keys.
- Uploaded files stay in the browser (the file name is saved). Add storage to keep them.
- Prices are placeholders.

## Real generations (kie.ai)

```
NODE_USE_ENV_PROXY=1 KIE_API_KEY=your_kie_key node server.js
```

- With `KIE_API_KEY` set, Create Video, Create Image, Image to Video, UGC and Ads Studio send real jobs to kie.ai. The server polls kie.ai every 4s and refunds credits on failure.
- Model mapping: Seedance 2.5 -> bytedance/seedance-2-5, Kling 4.0 -> kling-4.0/reference-to-video, Wan 3.0 -> wan/3-0-video, Veo -> veo-3-1 (veo3_lite), Nano Banana -> nano-banana-2-1, GPT Image -> gpt-image-2-6/economy-text-to-image.
- Avatar, Lipsync, Motion Control and Upscale are still simulated.
- `NODE_USE_ENV_PROXY=1` is only needed behind an HTTPS proxy.
- Result URLs are kie.ai temporary files. Copy them to your own storage before launch.
- Without `KIE_API_KEY` everything stays simulated.

## Deploy (Render)

`render.yaml` is a Render Blueprint: Node 22, `node server.js`, health check `/healthz`, and a 1 GB disk at `/var/data` for `data.db` (Starter plan; free instances lose data on restart).

1. Push this repo to GitHub (branch `main`).
2. In Render: New > Blueprint > pick the repo > Apply.
3. Optional: add `KIE_API_KEY` in the service's Environment tab to turn on real generations.
4. Point `app.motionlabs.agency` (or any domain) at the service under Settings > Custom Domains.

Every push to `main` redeploys automatically.

### Production settings
| Variable | Default | What it does |
|---|---|---|
| `NODE_ENV` | `production` on Render | Secure cookies, HSTS, placeholder billing off |
| `DATA_DIR` | `/var/data` on Render | Folder for `data.db` |
| `KIE_API_KEY` | unset | Real generations through kie.ai |
| `WELCOME_CREDITS` | `120` | Free credits on sign up |
| `ADMIN_EMAILS` | unset | Comma separated emails that can open the Home page media dashboard. Locally, with none set, every signed in user can |
| `ALLOW_TEST_BILLING` | unset | `1` re-enables the placeholder checkout and top ups (testing only) |

### Policies and security
- Legal pages: `#/legal/terms`, `#/legal/privacy`, `#/legal/acceptable-use`, `#/legal/refunds`, aligned with the Motion Labs agency policies (SYNTIXIS LABS PRIVATE LIMITED, Indian law, DPDP Act 2023). Have them reviewed by counsel before launch.
- Sign up requires agreeing to the Terms, Privacy and Acceptable Use policies (stored as `terms_at`).
- Users can delete their account and data from the Account page.
- Security headers (CSP, HSTS, nosniff, frame deny, referrer and permissions policy), Secure HttpOnly session cookie, rate limits on sign up, log in and contact.
- Fonts are self-hosted (`public/fonts`, SIL Open Font License), so no visitor data goes to Google.
- Placeholder checkout and top ups are blocked in production until a payment provider is connected.

## Home page media dashboard

Admins open **More > Home page media** (`#/admin`). Every picture and video on the home page (hero carousel, floating cards, Ads Studio banner) has a spot with Replace and Reset.
- Upload an MP4 (up to 80 MB) or an image (JPG, PNG or WebP, up to 8 MB). Images are converted to JPG in the browser; videos get a cover frame automatically.
- Or pick any clip already in the library.
- Changes are live at once, no redeploy. Uploads live in `DATA_DIR/uploads` (the Render disk), so they survive deploys.

## Logos

Model and company logos in `public/logos` come from LobeHub Icons (MIT). They are trademarks of their owners and are used only to identify the models on offer. See `public/logos/NOTICE.txt`.
