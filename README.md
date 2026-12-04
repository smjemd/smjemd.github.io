# Javad Emadi — Video Editor

English-language, short-form-first video editing portfolio.

Live website: https://javadcreate.top/

Hosted on Vercel since 2026-11-30. Vercel project `javad-portfolio` in team `emadi110al-8548s-projects` is linked to this original repository and deploys the production branch `main` automatically.

This is a plain HTML/CSS/JavaScript site served from the repository root (Other framework), plus one Node.js Vercel Function for the application form. No installation or build command is required. All fonts, images, scripts, and six videos are included locally. The form requires server-only `RESEND_API_KEY` and `RESEND_EMAIL_DOMAIN`, provisioned by the Resend integration for Production and Preview.

`site-config.js` supplies all six Selected Work cards through `samples` and `additionalSamples`; `galleryOrder` controls their order. DeFocus leads the gallery and Pavel Durov_01 remains second. The site opens directly with the supplied pixel-art studio scene, followed by Trusted by and Selected Work. Javad requested removing the name zoom, scrolling format rows, timeline and CUT/PACE/FEEL editing approach on 2026-12-04. Work links jump directly to `#samples`; old `#work` and `#approach` links also resolve there. Preserve all supplied portfolio media.

`clients` in `site-config.js` accepts entries with `id`, `name`, `image`, optional `role`, audience `detail` and `logo`. The cream-and-purple Trusted by strip sits below the opening. Its supplied portraits are framed with CSS while their original files stay intact; logos use contain sizing. Current entries: Jake Verda (600K YouTube subscribers), Jaffery (writer, 300K Instagram followers), Kavak Studio, Hadidi (writer, 100K Instagram followers), and Verda Studio. Names and audience counts were supplied by Javad on 2026-12-04; they were not independently verified. Do not invent endorsements, badges or audience figures.

The client row scrolls automatically in a seamless repeating loop. Desktop uses larger cards and 80px portraits; mobile retains 50px portraits and 72px cards. The measured group width determines both loop distance and the number of copies needed to fill the viewport. Copies are hidden from assistive tools. A Pause/Play control is available, and reduced-motion preference disables autoplay while retaining access to all five clients.

About uses equal-height desktop portrait/text columns with shared top and bottom edges. The Effect Controls box and its JavaScript animation were removed at Javad's request on 2026-12-04. The heading and biography/links remain; mobile retains the stacked layout. Do not restore the removed controls.

Vercel manages DNS for `javadcreate.top`. `www.javadcreate.top` redirects to the apex with HTTP 308. Both domains have automatic HTTPS certificates. Keep `CNAME` and `.nojekyll` as GitHub Pages recovery files; the prior ChatGPT Sites copy is also recovery only.

Third-party components retain their included licenses. No general license to reuse portfolio videos or images is granted.

## Application form

`#apply` replaces the former three-step process section. `application.css` and `application.js` provide the responsive form; `api/apply.mjs` validates requests and sends one email through Resend to the fixed recipient javadcreate@gmail.com. All seven fields are included in plain text and escaped HTML, with the applicant's email as Reply-To. No WhatsApp or phone field is used. Header Let's talk and Ask for a quote link to the form; Calendly remains available in the contact section.

The form preserves entries when a send fails, disables duplicate submission while sending, and reuses an idempotency key for unchanged retries. Required fields, supported profile URLs, numeric limits, reference links and body lengths are checked on both client and server. The server requires same-site JSON requests and checks a honeypot. These checks are basic spam deterrents; they are not a distributed rate limiter. No applicant data is stored in this repository or an application database. Resend handles email delivery; provider retention applies. Server logs contain provider IDs/status only, not form contents or credentials.

Keep Resend on its Free plan unless Javad explicitly authorizes otherwise. Never put API keys in browser code or Git. A local static server can preview the layout, but cannot execute the Vercel Function or deliver email. GitHub Pages recovery can serve the page only; the application endpoint requires Vercel.

## Calendar booking

`#book-call` sits immediately after the application form. It follows Javad's supplied screen recording: call details and talking points beside a two-week day picker. `booking.mjs` generates today plus the next thirteen days in the visitor's local date/time zone, including month/year rollover, and refreshes after midnight or returning to the tab. Date links pass `month` and `date` to the existing https://calendly.com/smjemd/discovery-call event. These are date shortcuts; actual appointment availability and time zones are controlled by Calendly.

Selecting a day or See all available times opens Calendly's official popup. Its CSS/script load only after interaction. The loader, hover transitions, entrance and popup effects respect reduced-motion preferences. Open Calendly in a new tab remains a direct fallback, including when JavaScript or the embed is unavailable. The popup locks background smooth scrolling, restores it after closing and temporarily uses the native cursor so the embedded booking controls remain usable. No API credentials, new scheduling backend, paid upgrade or automatic booking is involved. Keep the existing application/email handler and media intact.
