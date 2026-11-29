# VAULT UI DEMO

A front-end authentication UI demo for a college project, built with plain HTML, CSS, and vanilla JavaScript. No frameworks, no build step, no npm. Open `index.html` in a browser and it works.

---

## Demo disclaimer

This is a static front-end UI demo created for a college project. It is not a real service and has no backend. No accounts are created, no emails are sent, and nothing you type is transmitted over the network. The only browser storage used is `localStorage` for the optional "Remember me" username (the password is never stored).

---

## Features

**Three pages sharing one design system**

| Page | File | Purpose |
|---|---|---|
| Sign In | `index.html` | Login with demo credentials |
| Create Account | `signup.html` | Full registration form |
| Forgot Password | `forgot.html` | Email-based reset flow |

**Visual design**
- Dark graphite base (`#111113`) with warm amber accent (`#D4A853`)
- Split desktop layout: brand panel left, form card right
- Subtle SVG grain overlay and radial ambient glow for depth
- DM Serif Display (headings) + Inter (body) from Google Fonts
- Smooth card fade-in on page load
- Fully responsive from 320px; no horizontal scroll

**JavaScript features (all vanilla, no libraries)**
- Show / hide password toggle with inline SVG icons
- Live field validation with inline error messages and `aria-live` announcements
- Remember me: stores only the username in `localStorage`, never the password
- Simulated 1-second loading state with spinner on Sign In
- Demo credentials shown in a hint below the form
- Success state with personalized welcome message and Sign Out button
- Error shake animation on auth failure
- Caps Lock warning on the password field
- Password strength meter (4-level: Weak / Fair / Good / Strong)
- Confirm password match validation
- Terms checkbox required validation
- Forgot password confirmation message with the submitted email
- Floating labels on all inputs
- Copyright year set dynamically

**Accessibility**
- Semantic HTML5 (`<main>`, `<aside>`, `<section>`, `<form>`)
- Every `<input>` has a matching `<label>`
- `aria-required`, `aria-describedby`, `aria-live`, `role="alert"` where needed
- Keyboard-navigable, visible focus rings on all interactive elements
- WCAG AA contrast ratios throughout
- `prefers-reduced-motion` respected (all animations disabled)

---

## Demo credentials

```
Username:  demo
Password:  password123
```

---

## How to run

**Locally (zero setup)**

```bash
# Option A: just open the file
open index.html         # macOS
start index.html        # Windows
xdg-open index.html     # Linux

# Option B: use a local server (avoids any browser file:// quirks)
npx serve .
# or
python3 -m http.server 8080
```

Then navigate to `http://localhost:8080`.

**GitHub Pages**

1. Push the project root to a GitHub repository.
2. Go to **Settings > Pages**.
3. Under **Source**, choose the branch (e.g. `main`) and folder (`/ (root)`).
4. Click **Save**.
5. GitHub will publish the site at `https://<your-username>.github.io/<repo-name>/`.

No build step or workflow file needed -- the project is static HTML/CSS/JS.

---

## Project structure

```
.
+-- index.html          Login page
+-- signup.html         Create Account page
+-- forgot.html         Forgot Password page
+-- favicon.svg         SVG favicon (geometric amber lockup)
+-- css/
|   +-- style.css       Shared design system: tokens, layout, components
+-- js/
|   +-- app.js          All client-side logic
+-- README.md
```

---

## Design tokens (css/style.css)

All colors, spacing, radii, and transitions are set as CSS custom properties on `:root`. To retheme, change the values in that block -- no other files need to change.

```css
--clr-accent:    #D4A853;   /* warm amber -- swap to teal if preferred */
--clr-bg:        #111113;   /* deepest background */
--clr-surface:   #18181c;   /* card surface */
--font-heading:  'DM Serif Display', Georgia, serif;
--font-body:     'Inter', system-ui, sans-serif;
```

---
NAME - VAISHNAVI ISRANNAVAR

&copy; 2024 Vault, Inc. All rights reserved.
