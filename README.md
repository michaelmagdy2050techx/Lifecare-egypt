# LifeCare landing page

A static marketing site for LifeCare (plain HTML, CSS and JS, no build step). It is Arabic by default, with an English toggle.

## Files
- `index.html`: the page content (Arabic text lives here)
- `styles.css`: design and responsive layout
- `main.js`: links into the system, the language toggle (English text lives here), the role tabs and the hero animation
- `assets/`: logo crops, favicon and social share image

## Linking to the system
Every button with a `data-app="/path"` attribute links into the system. Set the base address at the top of `main.js`:

```js
const APP_URL = "https://life-care-front.vercel.app";
```

## Running locally
```bash
python3 -m http.server 8080
```

## Deploying to Vercel
Import this repository into Vercel as a new project. There is no build command and no root directory to set.

To open the page in English, use `?lang=en`.
