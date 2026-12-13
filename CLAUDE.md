# Motion Labs site

Zero-dependency Node 22 server (`server.js`) plus a vanilla SPA in `public/`. Tests: `node --test`.
Never commit `data.db` (user accounts and sessions).

## Deploy Configuration (configured by /setup-deploy)
- Platform: Render
- Production URL: https://motionlabs.onrender.com (confirm after the first deploy; Render may add a suffix)
- Deploy workflow: auto-deploy on push
- Deploy status command: HTTP health check
- Merge method: squash
- Project type: web app
- Post-deploy health check: https://motionlabs.onrender.com/healthz

### Custom deploy hooks
- Pre-merge: node --test
- Deploy trigger: automatic on push to main
- Deploy status: poll production URL
- Health check: https://motionlabs.onrender.com/healthz
