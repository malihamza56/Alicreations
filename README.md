# Portfolio

Plain HTML, CSS and JavaScript. No build step, no frameworks, no libraries.

```
index.html        page content
style.css         all styling (light + dark theme variables at the top)
js/main.js        menu, scroll reveal, cursor, contact form, WhatsApp widget, theme toggle
js/sparkles.js    twinkling-star background (one canvas)
js/hero3d.js      pointer tilt + pause-when-offscreen for the 3D hero
js/intro.js       3D intro loader (progress, skip, opens the gates)
assets/           images (WebP, resized) and the CV
```

## Where to change things

- Email / WhatsApp number: top of `js/main.js`
- Colours and fonts for each theme: the `:root` and `[data-theme="dark"]` blocks at the top of `style.css`
- 3D hero: the "HERO 3D SCENE" section in `style.css` (the 3D is pure CSS)
- Number of sparkles: `populate()` in `js/sparkles.js`
- 3D intro loader: the "3D INTRO LOADER" section at the end of `style.css` (it uses the theme variables, so it follows light/dark automatically); timings are at the top of `js/intro.js`
- Floating text bar at the end of the home section: `.hero-marquee-wrap` in `index.html`, styles under "HERO FLOATING TEXT BAR" in `style.css`

## Performance notes

- Nothing animates at rest except the 3D hero and the sparkles, and both stop when off-screen or when the tab is hidden.
- Backdrop blur is desktop-only; touch screens use a denser card instead.
- Images are WebP, sized to how they are displayed, and lazy-loaded below the fold.
- `prefers-reduced-motion` turns the animations off.
