# Operate Prompt Studio

Production: https://saltylessons.pages.dev. This is a Cloudflare Pages Direct Upload project. Build from this repo, then deploy from `site/`:

```sh
cd site
node build.mjs
npx --yes wrangler@4.176.0 pages deploy public --project-name saltylessons --branch main
```

Before using Studio, open your [Cloudflare Dashboard](https://dash.cloudflare.com/), choose **Workers & Pages → saltylessons → Settings → Variables and Secrets**, then replace the temporary `SITE_PASSCODE` **Production secret** with your own randomly generated password of at least 12 characters. Keep `SESSION_SECRET` as a separate encrypted secret. Neither should be entered into repository files, chat, or client JavaScript. Redeploy after updating bindings if Cloudflare requires it. The deployment test used an ephemeral test passcode; it is not a permanent personal sign-in credential. Changing it invalidates prior signed sessions. Existing settings for other accounts and Pages projects were not changed.

Use a password manager to save your passcode. Studio expires sessions after 8 hours. No files are uploaded or lesson inputs retained by the app. The site shell is public but generating a prompt requires a valid signed session on the server. GitHub releases in `motionssalt/saltylessons` are public and can be opened directly.
