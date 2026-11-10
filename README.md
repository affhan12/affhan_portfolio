# Md. Affhan Anwar Bhuiyan — Portfolio Website

A static, single-page academic portfolio (HTML + CSS + JavaScript). No backend, database, build step or login needed.

## Folder structure

```
portfolio/
├── index.html                    ← all page content
├── css/
│   └── style.css                 ← design system and responsive layout
├── js/
│   └── main.js                   ← menu, scroll effects, animations
├── assets/
│   └── profile-placeholder.svg   ← replace with your photo
└── README.md
```

## Things to personalise (5 minutes)

1. **Profile photo**: add a square photo, e.g. `assets/profile.jpg`, then in `index.html` change
   `src="assets/profile-placeholder.svg"` to `src="assets/profile.jpg"`.
2. **CV**: put your PDF at `assets/Affhan-Anwar-CV.pdf`, then in `index.html` change the Download CV link from
   `assets/CV-placeholder.pdf` to `assets/Affhan-Anwar-CV.pdf`. Until then the button shows a "coming soon" message.
3. **Project links**: each project has a "Project link (coming soon)" button. When a project has a real repository or demo, replace `href="#"` with its URL and remove `data-placeholder="true"`.
4. **Email (optional)**: no email is shown, to avoid publishing contact details you did not ask for. To add one, copy a `contact__item` block in the Contact section.

Test locally by double-clicking `index.html`.

---

## Publish online for free

Pick one. All three are free for static sites and give you a public HTTPS link.

### Option A — Netlify Drop (fastest, no account setup beyond sign-up)
1. Go to https://app.netlify.com/drop and sign up/log in.
2. Drag the whole `portfolio` folder onto the page.
3. Your site is live at a `https://something.netlify.app` link. Rename it under *Site configuration → Change site name*.

### Option B — GitHub Pages
1. Create a free account at https://github.com and make a new **public** repository (e.g. `portfolio`).
2. Click *Add file → Upload files*, drag in the *contents* of the `portfolio` folder (so `index.html` is at the repository root), then *Commit*.
3. Go to *Settings → Pages*. Under *Build and deployment*, choose *Deploy from a branch*, select `main` and `/ (root)`, then *Save*.
4. After a minute your site is at `https://YOUR-USERNAME.github.io/portfolio/`.

### Option C — Cloudflare Pages / Vercel
Create a free account, choose *Upload assets* (Cloudflare Pages) or import the GitHub repository (Vercel), leave the build command empty and set the output directory to the root.

---

## Add it to your Google Sites portfolio

Copy your published link from above first.

### Method 1 — Link button (most reliable, recommended)
1. Open your site in Google Sites and click *Insert → Button* (or select text and add a link).
2. Label it "View My Full Portfolio" and paste your published URL.
3. Click *Publish*.

### Method 2 — Embed the page
1. In Google Sites, open the page you want, then *Insert → Embed*.
2. Choose the **By URL** tab and paste your `https://…` link.
3. Click *Insert*, then resize the embed to full width and as tall as possible.
4. Click *Publish*.

> **Note:** Google Sites embeds the page in an iframe. Some hosts block this, and the page can look cramped inside the frame. If the embed is blank or awkward, use Method 1, which always works and shows the portfolio at full size.

### Method 3 — Paste the code (small scale only)
*Insert → Embed → Embed code* accepts HTML but only as a single block (no separate CSS/JS files), so it is not recommended for this multi-file site.

---

## Customising colours

All colours are variables at the top of `css/style.css` (`--navy-900`, `--blue-500`, `--cyan-500`, …). Change them there and the whole site updates.
