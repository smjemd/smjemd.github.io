# Javad Emadi — Video Editor

English-language, short-form-first video editing portfolio.

Live website: https://javadcreate.top/

Hosted on Vercel since 2026-11-30. Vercel project `javad-portfolio` in team `emadi110al-8548s-projects` is linked to this original repository and deploys the production branch `main` automatically.

This is a plain HTML/CSS/JavaScript site served from the repository root (Other framework). No installation, build command, or environment variables are required. All fonts, images, scripts, and six videos are included locally.

`site-config.js` controls four timeline samples and two additional gallery samples. `galleryOrder` controls Selected Work independently of the timeline. DeFocus leads both sections; Pavel Durov_01 remains the second gallery card. The site opens directly with the supplied pixel-art studio scene; the former name zoom and scrolling format rows were removed on 2026-12-04. Preserve the thumbnail-filled approach words and responsive portrait timeline when editing.

`clients` in `site-config.js` accepts former-client entries with `id`, `name`, `image`, optional `role`, audience `detail` and `logo`. The cream-and-purple client strip sits below the opening. Its supplied portraits are framed with CSS while their original files stay intact; logos use contain sizing. Current entries: Jake Verda (600K YouTube subscribers), Jaffery (writer, 300K Instagram followers), Kavak Studio, and Hadidi (writer, 100K Instagram followers). Names and audience counts were supplied by Javad on 2026-12-04; they were not independently verified. Do not invent endorsements, badges or audience figures.

The client row scrolls automatically in a seamless repeating loop. Desktop uses larger cards and 80px portraits; mobile retains 50px portraits and 72px cards. The measured group width determines both loop distance and the number of copies needed to fill the viewport. Copies are hidden from assistive tools. A Pause/Play control is available, and reduced-motion preference disables autoplay while retaining access to all four clients.

Vercel manages DNS for `javadcreate.top`. `www.javadcreate.top` redirects to the apex with HTTP 308. Both domains have automatic HTTPS certificates. Keep `CNAME` and `.nojekyll` as GitHub Pages recovery files; the prior ChatGPT Sites copy is also recovery only.

Third-party components retain their included licenses. No general license to reuse portfolio videos or images is granted.
