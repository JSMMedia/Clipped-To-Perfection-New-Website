# Clipped to Perfection website - redesign handoff

Prepared Dec 16, 2026. Written for a new session with no prior context.

## 1. The job

Redesign **clippedtoperfection.us** from scratch. **Do not keep the current design, layout, colors, fonts or page structure.** Treat the current site as a content source only.

**Keep the same content:** every page, all headings and copy (word for word), the images, the services list, contact details, the contact form and its behavior, and the legal pages. The new design can rearrange where content sits on a page and how it is presented (cards, grids, sliders, etc.), but it must not rewrite, shorten or add marketing copy unless the owner asks.

**Business:** Clipped To Perfection LLC, a locally owned lawn care and landscaping company in Citrus County, Florida (Crystal River, Lecanto, Inverness, Homosassa and surrounding areas). Owner: Blaine Perry. Website built and maintained by JSM Media (credit stays in the footer).

**Tone for any new UI text (buttons, labels):** plain and professional, not salesy. No hype words. Do not use em dashes; use a plain hyphen.

## 2. Where it lives (technical)

- **Repo:** github.com/JSMMedia/Clipped-To-Perfection-New-Website, branch `main`. Every merge to `main` deploys to production automatically.
- **Hosting:** Cloudflare Workers with static assets, Worker name `clipped-to-perfection-new-website`, custom domains `clippedtoperfection.us` and `www.clippedtoperfection.us`. Deploy runs `npx wrangler deploy` with **no build step**, so the site must stay plain static files in the repo root (HTML, CSS, JS, images). If you want a framework, it must output static files that this Worker serves; confirm with the owner first. Simplest: keep plain HTML/CSS/JS.
- **Clean URLs:** `/contact` serves `contact.html`, etc. Keep the file names so URLs do not change.
- **Do not touch these files (they run the contact form backend and deploy):** `wrangler.jsonc`, `worker/index.js`, `.assetsignore`, `_redirects`, `robots.txt`. Update `sitemap.xml` only if a page is added or removed.
- **Mobile first.** Most visitors are on phones. Everything must work and read well at 375px wide.

## 3. Pages to rebuild (keep these URLs)

| URL | File | Purpose |
| --- | --- | --- |
| / | index.html | Home |
| /gallery | gallery.html | Work gallery by service + before/after sliders |
| /contact | contact.html | Contact form (see section 5, strict rules) |
| /success | success.html | Shown after a successful form send |
| /privacy-policy | privacy-policy.html | Legal, copy must stay verbatim |
| /terms-of-service | terms-of-service.html | Legal, copy must stay verbatim |
| /text-messaging | text-messaging.html | SMS opt-in evidence page for carrier review. Not in the main menu; linked from Terms and Privacy section 3. Copy and images verbatim |

Redirects already handled by `_redirects`: /terms, /terms.html, /privacy, /privacy.html.

`/admin` is an old Decap/Netlify CMS that does not work on Cloudflare. Leave the folder alone; do not link to it. Ask the owner before removing it.

## 4. Site-wide content

### Top bar / header (current content)
- "CALL NOW! (352) 212-5603" (tel:3522125603). **Keep (352) 212-5603 everywhere it appears outside the legal pages (header, footer, success page, map popups, floating contact button, form error message) for now.** The owner will switch those to (352) 436-6868 later as a separate change.
- Logo: `logo.png` (alt "Clipped to Perfection"), links home.
- Main nav: HOME, SERVICES (dropdown), GALLERY, CONTACT US, plus a CONTACT US button.
- Services dropdown items (each links to the matching gallery section anchor):

[IMG: logo.png | alt: "Clipped to Perfection"]
- [HOME](index.html)
- [SERVICES](#)

[Lawn Care & Maintenance](gallery.html#lawn-care)
[Landscaping](gallery.html#landscaping)
[Tree Trimming & Pruning](gallery.html#tree-trimming)
[Sod Installation](gallery.html#sod-installation)
[Rock & Mulch Installation](gallery.html#rock-mulch)
[Yard Cleanups](gallery.html#yard-cleanups)
[Brush Clearing](gallery.html#brush-clearing)
[Debris Removal](gallery.html#debris-removal)
[Tractor Work](gallery.html#tractor-work)
[Irrigation Services](gallery.html#irrigation)
[Land Clearing](gallery.html#land-clearing)
[Retaining Walls & Hardscaping](gallery.html#hardscaping)
[Pressure Washing](gallery.html#pressure-washing)
- [GALLERY](gallery.html)
- [CONTACT US](contact.html)
[LINK/BUTTON: CONTACT US -> contact.html]

### Footer (current content)
**Get In Touch**
Phone
[(352) 212-5603](tel:3522125603)
Email
[clippedtoperfection@gmail.com](mailto:clippedtoperfection@gmail.com)
Address
1087 North Sloan Terrace
Lecanto, FL 34461
**Hours**
Monday - Friday
9:00 AM - 5:00 PM
**Service Areas**
Dade City • Spring Hill

Ocala • Lecanto

Crystal River • Inverness

& Surrounding Areas
**Quick Links**
- [Home](index.html)
- [Gallery](gallery.html)
- [Contact Us](contact.html)
[LINK/BUTTON: Contact Us -> contact.html]
© 2026 Clipped to Perfection. All Rights Reserved.  |  [Privacy Policy](privacy-policy.html)  |  [Terms of Service](terms-of-service.html) · Website by [JSM Media](https://jsmmedia.online/)

Keep: the Privacy Policy and Terms of Service links, the "Website by JSM Media" credit linking to https://jsmmedia.online/, and the copyright line.

### Floating contact button (every page)
A round button fixed to the corner that opens a small popup: heading "Contact Us", a "Call Now (352) 212-5603" button (tel:3522125603) and an "Email Us" button (mailto:clippedtoperfection@gmail.com). Keep the feature; restyle freely.

### Service area map (home page)
Interactive Leaflet/OpenStreetMap map with a marker for each city; each popup shows the city name, "Full Service Available" and a "Call Now" button (tel:3522125603). Cities and coordinates:
Dade City [28.3646, -82.1959], Spring Hill [28.4800, -82.5331], Ocala [29.1872, -82.1401], Lecanto [28.8397, -82.4821], Crystal River [28.9025, -82.5931], Inverness [28.8358, -82.3312]. Keep a map (any map library) or an equivalent visual of the service area.

### Reviews (home page)
Currently an EmbedSocial Google Reviews widget (data-ref `a724c65951dd77092117c01121ec4c6e92db082a`, script https://embedsocial.com/cdn/ht.js) under the heading "What Our Customers Say". Keep it working in the new design. (A switch to reviews pulled directly from the Google Business Profile API is planned but waiting on Google approval; do not build it now.) `js/google-reviews.js` is an unused older attempt.

## 5. Contact form - strict rules (the redesign must not break this)

The form posts to a same-site endpoint `/api/contact` (the Worker). The Worker verifies a Cloudflare Turnstile token, then forwards the fields to a Google Form. The Google Form drives the owner's emails and lead tracking. Restyle the form freely, but keep all of the following exactly.

**Fields, in this order** (names, types, required flags and option values must stay identical):

| Label | name | Type | Required | Google Form entry |
| --- | --- | --- | --- | --- |
| Name * | name | text, placeholder "John Smith" | yes | entry.2129619360 |
| Email * | email | email, placeholder "example@email.com" | yes | entry.243665699 |
| Phone * | phone | tel, placeholder "123-456-7890" | yes | entry.2104184592 |
| Service Needed * | service | select | yes | entry.1342116328 |
| Service Address * | address | text, placeholder "123 Main St, City, FL" | yes | entry.776564255 |
| How did you hear about us? * | heardAbout | select | yes | entry.1238688125 |
| Who referred you? (optional) / Please tell us * | heardOther | text, max 200 | only when "Other" | entry.1315665498 |
| Message | message | textarea | no | entry.115339051 (with consent line appended) |
| Service texts checkbox | smsConsent | checkbox, unchecked | no | in message line |
| Marketing texts checkbox | smsMarketingConsent | checkbox, unchecked | no | in message line |

**Service options** (values must match the Google Form exactly, including "&"): Lawn Care & Maintenance; Sod Installation; Tree Trimming & Removal; Retaining Walls & Hardscaping; Landscaping; Land Clearing; Other Inquiries. First option "Select a service..." with empty value.

**How did you hear about us? options, in this order:** Advertisement (Google Ads, Facebook, Instagram, YouTube, etc.); Social media (Facebook, Instagram, TikTok, Nextdoor, etc.); Google search / online search; Google Maps / Google Business listing; Referral; Saw our truck, trailer or yard sign; Past or current customer; Other. First option "Select one..." with empty value.
- Referral: show the follow-up box labeled "Who referred you? (optional)".
- Other: show it labeled "Please tell us *" and require it.
- Anything else: hide and clear the box. entry.1315665498 is sent empty unless Referral or Other.

**Message line format** (always appended to entry.115339051, after the message text and a blank line if there is a message):
`[SMS consent: YES|NO | Marketing SMS consent: YES|NO | <ISO 8601 timestamp>]`

**Consent checkboxes:** two separate boxes, both **unchecked by default**, both optional, form sends without them. Their wording must stay **word for word** (carrier compliance). The service box label links to the Privacy Policy and Terms of Service. Exact text is in Appendix C.

**Validation:** the form uses `novalidate` with custom inline errors under each field (red border + message), shown on submit and cleared as the user fixes the field. Messages, word for word:
- name: "Please enter your name."
- email (must match `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`): "Please enter a valid email address, like name@example.com."
- phone (10 or 11 digits): "Please enter a valid 10-digit phone number, like 352-212-5603."
- service: "Please select a service."
- address: "Please enter the service address."
- heardAbout, and heardOther when Other is chosen: "Please tell us how you heard about us."

Keep the errors inline and accessible (aria-invalid, aria-describedby).

**Turnstile (spam check):** Cloudflare Turnstile, Managed mode, explicit render, site key `0x4AAAAAAGr4jh8zMwlOV0h-`, action `contact`, placed above the Send button. Send stays disabled until the check passes. Token goes in field `cf-turnstile-response`. Script: `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=...`.

**Sending:** POST the fields as multipart FormData (keys `entry.*` above + `cf-turnstile-response`) to `/api/contact`.
- 200: go to `/success.html`.
- 403: show "Please complete the check and try again." and reset Turnstile.
- Any other error or network failure: show "Please call us at (352) 212-5603." and reset Turnstile.
- Never send straight to Google from the browser and never show success on failure.

The simplest safe path: reuse the existing scripts at the bottom of `contact.html` (validation, Google Forms submission, Turnstile) unchanged and restyle the markup around them, keeping the same `id`/`name` attributes (`contactForm`, `sendBtn`, `turnstileWidget`, `formStatus`, `heardOtherWrap`, `heardOtherLabel`, `heardOther`).

## 6. Legal and SMS pages - verbatim

`privacy-policy.html`, `terms-of-service.html` and `text-messaging.html` are reviewed by phone carriers for the business's text messaging registration. **Do not change a single word, number, link or the order of sections.** Restyle only (fonts, colors, spacing, layout around the text). Keep:
- Page titles exactly "Privacy Policy", "Terms of Service", "Text Messaging Opt-In".
- Text left-aligned and easy to read on a phone.
- The "Last updated" dates as they are.
- On /text-messaging, the three images (`images/sms/website-form-consent.png`, `images/sms/paper-consent-sample.png`, `images/sms/qr-flyer-sample.png`) and the text bubble sample. If the contact form's look changes, tell the owner: the form screenshot on /text-messaging should be retaken from the new form showing both unchecked consent boxes with their full wording.

## 7. Images

All images are in `/images` (WebP, plus one MP4). Use the ones the current pages use (list below, also shown in place in the appendices). You may also use the unused ones where they fit, but check with the owner before showing anything new. Write useful alt text; existing alt text is in the appendices.

**Used now (59):** after-1.webp, after-2.webp, after-3.webp, after-4.webp, before-1.webp, before-2.webp, before-3.webp, before-4.webp, brush-clearing-1.webp, brush-clearing-2.webp, brush-clearing-3.mp4, debris-removal-1.webp, debris-removal-2.webp, debris-removal-3.webp, emojis.com lawn-mower-.png, gallery-hero-fallback.webp, gallery6.webp, hardscaping-1.webp, hardscaping-2.webp, hardscaping-3.webp, hero-bg.webp, home3.webp, home4.webp, image.webp, image1.webp, irrigation-1.webp, irrigation-2.webp, irrigation-3.webp, land-clearing-1.webp, land-clearing-2.webp, land-clearing-3.webp, landscape1.webp, landscaping-1.webp, landscaping-2.webp, landscaping-3.webp, lawn-care-1.webp, lawn-care-2.webp, lawn-care-3.webp, lawn2.webp, our-team.webp, pressure-washing-1.webp, pressure-washing-2.webp, pressure-washing-3.webp, rock-mulch-1.webp, rock-mulch-2.webp, rock-mulch-3.webp, sms, sod-installation-1.webp, sod-installation-2.webp, sod-installation-3.webp, tractor-work-1.webp, tractor-work-2.webp, tractor-work-3.webp, tree-service-1.webp, tree-service-2.webp, tree-service-3.webp, yard-cleanups-1.webp, yard-cleanups-2.webp, yard-cleanups-3.webp

**Not used now (44):** action-shot.webp, gallery1.webp, gallery2.webp, gallery3.webp, gallery4.webp, gallery5.webp, hardscape1.webp, hardscape2.webp, hardscape3.webp, home1.webp, home2.webp, home5.webp, home6.webp, landscape2.webp, landscape3.webp, lawn-extra1.webp, lawn1-old.webp, lawn3.webp, lawn4-new.webp, lawn4.webp, lawn5.webp, lawn6.webp, project1.webp, project10.webp, project11.webp, project14.webp, project15.webp, project16.webp, project17.webp, project18.webp, project19.webp, project2.webp, project20.webp, project3.webp, project4.webp, project5.webp, project6.webp, project7.webp, project8.webp, project9.webp, team-photo.webp, tree1.webp, tree2.webp, tree3.webp

## 8. SEO and meta

Keep each page's title and meta description (Appendix D). Keep the LocalBusiness JSON-LD on the home page. **Fix during the redesign:** the og:url, og:image and JSON-LD `url`, `@id`, `image` still point to `clippedtoperfection.com`; change them to `https://clippedtoperfection.us`. Remove the dead Netlify Identity script (`identity.netlify.com/v1/netlify-identity-widget.js`) from page heads.

## 9. Done means

- Every page above rebuilt in the new design, all copy word for word, nothing missing.
- Contact form tested: validation errors, Referral/Other box, Turnstile gating, success redirect, error messages. A real test send arrives in the Google Form with all fields, the consent line and both "How did you hear about us?" answers.
- Legal and /text-messaging text identical to before (diff the visible text).
- Works at 375px, 768px and desktop; no horizontal scrolling; images lazy-load; Lighthouse performance and accessibility are good.
- Work goes in a branch and pull request; merging to `main` is what deploys.

---

## Appendix A - Home page copy (index.html)
In page order. `[IMG: ...]`, `[BACKGROUND IMAGE: ...]` and `[LINK/BUTTON: text -> href]` mark media and buttons.

# Professional Landscaping & Lawn Care Services
**Transform Your Outdoor Space in Central Florida**
[LINK/BUTTON: CONTACT US -> contact.html]
## [Professional Landscaping & Property Maintenance in Central Florida](#)
At Clipped to Perfection, we provide professional lawn care and landscaping services throughout Citrus County and the surrounding areas. Our team handles everything from routine property maintenance to complete outdoor transformations.
Whether you need a one-time cleanup or ongoing care for your residential or commercial property, we deliver consistent quality and reliable service you can count on.
## Why Choose Clipped to Perfection?
#### 5+ Years of Experience
We've been transforming outdoor spaces in Citrus County and surrounding areas with quality workmanship and reliable service since day one.
#### Locally Owned & Operated
As a family-owned business, we treat every property with the same care and attention we'd give our own. Your satisfaction is our priority.
#### Quality Work, Every Time
From mowing to hardscapes, we bring integrity, pride, and attention to detail to every job. We don't just cut grass, we transform properties.
[BACKGROUND IMAGE: images/landscape1.webp]
[IMG: images/our-team.webp | alt: "Clipped to Perfection Team"]
## Meet the Owner & Our Team
Clipped to Perfection is a locally owned and operated lawn care and landscaping company proudly serving Citrus County, Florida and the surrounding areas. We specialize in lawn care and landscaping, and we take pride in delivering quality work for both residential and commercial properties.
We've been in business for over 5 years, and our mission is simple: bring your vision to life and leave you smiling when the job is done. From mowing and maintenance to hardscapes, mulch, rock, sod installation, and tractor work, we treat every property with integrity, pride, and attention to detail.
This business started from a lifelong passion for the outdoors and working the land. I grew up in Summerfield, Florida, riding a mower with a chicken at just 7 years old. I've always been in the yard, learning hands-on, getting my hands dirty, and finding joy in making grass look right. By the time I was 12, my grandpa had me up in a tree lift, teaching me real-world skills and work ethic that still guide how we operate today.
We don't just cut grass, we transform outdoor spaces into clean, functional, and well-maintained properties you can be proud of. When you hire Clipped to Perfection, you're hiring experience, reliability, and a team who truly loves what they do.
[LINK/BUTTON: View Our Work -> gallery.html]
## What Our Landscapers Offer Your Commercial or Residential Property
[IMG: images/landscaping-1.webp | alt: "Landscaping"]
#### Landscaping
Complete landscape design and installation to transform your outdoor spaces with professional results.
[IMG: images/hardscaping-1.webp | alt: "Retaining Walls & Hardscaping"]
#### Retaining Walls & Hardscaping
Professional hardscaping services including retaining walls, walkways, and durable outdoor structures.
[IMG: images/sod-installation-1.webp | alt: "Sod Installation"]
#### Sod Installation
New lawn installation and sod replacement to create beautiful, healthy grass for your property.
[IMG: images/tree-service-1.webp | alt: "Tree Trimming & Pruning"]
#### Tree Trimming & Pruning
Expert tree trimming and pruning to keep your trees healthy, safe, and looking their best.
[IMG: images/pressure-washing-1.webp | alt: "Pressure Washing"]
#### Pressure Washing
Power washing for driveways, patios, walkways, and more to restore and maintain your property's appearance.
[IMG: images/lawn2.webp | alt: "Many More Services"]
#### [& Many More!](gallery.html)
Explore our complete range of professional landscaping services including lawn care, irrigation, land clearing, and much more in our full gallery.
## Service Areas
### Our Service Areas
Dade City
Spring Hill
Ocala
Lecanto
Crystal River
Inverness
## What Our Customers Say
[LINK/BUTTON: Embed Google reviews -> https://embedsocial.com/blog/embed-google-reviews/]
### Ready to Transform Your Outdoor Space?
Contact us today to discuss your landscaping or lawn care project and your property's needs.
[LINK/BUTTON: CONTACT US -> contact.html]

## Appendix B - Gallery copy (gallery.html)
Each service section has an anchor id matching the nav links (#lawn-care, #landscaping, #tree-trimming, #sod-installation, #rock-mulch, #yard-cleanups, #brush-clearing, #debris-removal, #tractor-work, #irrigation, #land-clearing, #hardscaping, #pressure-washing) and #before-after. Images open in a lightbox with previous/next arrows. The hero plays `images/brush-clearing-3.mp4` with `images/gallery-hero-fallback.webp` as the fallback. Before/after pairs use a draggable comparison slider.

[VIDEO SOURCE: images/brush-clearing-3.mp4]
[BACKGROUND IMAGE: images/gallery-hero-fallback.webp]
# Our Work Gallery
**Browse Our Projects by Service Category**
## Landscaping
Complete landscape design and installation to transform your outdoor spaces
[IMG: images/landscaping-1.webp | alt: "Landscape Design"]
[IMG: images/landscaping-2.webp | alt: "Landscape Installation"]
[IMG: images/landscaping-3.webp | alt: "Garden Landscaping"]
[IMG: images/image.webp | alt: "Professional Landscaping"]
[IMG: images/image1.webp | alt: "Landscape Transformation"]
## Lawn Care & Maintenance
Professional mowing, edging, and weekly lawn care
[IMG: images/lawn-care-1.webp | alt: "Lawn Care"]
[IMG: images/lawn-care-2.webp | alt: "Lawn Mowing"]
[IMG: images/lawn-care-3.webp | alt: "Lawn Maintenance"]
## Tree Trimming & Pruning
Expert tree care and maintenance
[IMG: images/tree-service-1.webp | alt: "Tree Trimming"]
[IMG: images/tree-service-2.webp | alt: "Tree Pruning"]
[IMG: images/tree-service-3.webp | alt: "Palm Trimming"]
## Sod Installation
New lawn installation and sod replacement
[IMG: images/sod-installation-1.webp | alt: "Sod Installation"]
[IMG: images/sod-installation-2.webp | alt: "New Sod"]
[IMG: images/sod-installation-3.webp | alt: "Sod Laying"]
## Rock & Mulch Installation
Decorative rock and mulch for landscape beds
[IMG: images/rock-mulch-1.webp | alt: "Rock Installation"]
[IMG: images/rock-mulch-2.webp | alt: "Mulch Beds"]
[IMG: images/rock-mulch-3.webp | alt: "Rock Landscaping"]
## Yard Cleanups
Spring and fall cleanup services
[IMG: images/yard-cleanups-1.webp | alt: "Yard Cleanup"]
[IMG: images/yard-cleanups-2.webp | alt: "Fall Cleanup"]
[IMG: images/yard-cleanups-3.webp | alt: "Spring Cleanup"]
## Brush Clearing
Heavy brush and vegetation removal
[VIDEO: images/brush-clearing-3.mp4 | alt: ""]
[IMG: images/brush-clearing-1.webp | alt: "Brush Clearing"]
[IMG: images/brush-clearing-2.webp | alt: "Vegetation Removal"]
## Debris Removal
Hauling and disposal of yard waste
[IMG: images/debris-removal-1.webp | alt: "Debris Removal"]
[IMG: images/debris-removal-2.webp | alt: "Waste Hauling"]
[IMG: images/debris-removal-3.webp | alt: "Yard Waste"]
## Tractor Work
Heavy equipment services for large properties
[IMG: images/tractor-work-1.webp | alt: "Tractor Work"]
[IMG: images/tractor-work-2.webp | alt: "Heavy Equipment"]
[IMG: images/tractor-work-3.webp | alt: "Site Work"]
## Irrigation Services
System installation and maintenance
[IMG: images/irrigation-1.webp | alt: "Irrigation System"]
[IMG: images/irrigation-2.webp | alt: "Sprinkler Installation"]
[IMG: images/irrigation-3.webp | alt: "Irrigation Maintenance"]
## Land Clearing
Site preparation and land development
[IMG: images/land-clearing-1.webp | alt: "Land Clearing"]
[IMG: images/land-clearing-2.webp | alt: "Site Clearing"]
[IMG: images/land-clearing-3.webp | alt: "Property Clearing"]
## Retaining Walls & Hardscaping
Durable outdoor structures and stonework
[IMG: images/hardscaping-1.webp | alt: "Retaining Wall"]
[IMG: images/hardscaping-2.webp | alt: "Hardscaping"]
[IMG: images/hardscaping-3.webp | alt: "Pavers"]
## Pressure Washing
Power washing for driveways, patios, and more
[IMG: images/pressure-washing-1.webp | alt: "Pressure Washing"]
[IMG: images/pressure-washing-2.webp | alt: "Power Washing"]
[IMG: images/pressure-washing-3.webp | alt: "Driveway Cleaning"]
## Before & After Transformations
Drag the slider to see the dramatic improvements we've made to properties throughout Central Florida
### Commercial Landscaping
Professional landscape beds with fresh mulch and new plantings
[IMG: images/before-1.webp | alt: "Before"]
[IMG: images/after-1.webp | alt: "After"]
BEFORE
AFTER
### Commercial Sod Installation
Professional lawn installation from bare ground
[IMG: images/before-2.webp | alt: "Before"]
[IMG: images/after-2.webp | alt: "After"]
BEFORE
AFTER
### Mulching & Home Landscaping
Complete property transformation with new landscaping and mulch beds
[IMG: images/before-3.webp | alt: "Before"]
[IMG: images/after-3.webp | alt: "After"]
BEFORE
AFTER
### Hardscaping & Paver Installation
Custom paver walkways and hardscape features
[IMG: images/before-4.webp | alt: "Before"]
[IMG: images/after-4.webp | alt: "After"]
BEFORE
AFTER
## Ready to Transform Your Property?
Contact us today to discuss your project.
[LINK/BUTTON: CONTACT US -> contact.html]
[BUTTON] ×
[BUTTON] ❮
[BUTTON] ❯

## Appendix C - Contact page copy (contact.html)

[BACKGROUND IMAGE: images/gallery6.webp]
# Contact Us
**Get in Touch Today**
## Send Us a Message
Fill out the form below and we'll get back to you as soon as possible.
[LABEL] Name *
[FIELD input name="name" type="text" placeholder="John Smith" required]
[LABEL] Email *
[FIELD input name="email" type="email" placeholder="example@email.com" required]
[LABEL] Phone *
[FIELD input name="phone" type="tel" placeholder="123-456-7890" required]
[LABEL] Service Needed *
[FIELD select name="service" type="" placeholder="" required]
  - option: Select a service...
  - option: Lawn Care & Maintenance
  - option: Sod Installation
  - option: Tree Trimming & Removal
  - option: Retaining Walls & Hardscaping
  - option: Landscaping
  - option: Land Clearing
  - option: Other Inquiries
[LABEL] Service Address *
[FIELD input name="address" type="text" placeholder="123 Main St, City, FL" required]
[LABEL] How did you hear about us? *
[FIELD select name="heardAbout" type="" placeholder="" required]
  - option: Select one...
  - option: Advertisement (Google Ads, Facebook, Instagram, YouTube, etc.)
  - option: Social media (Facebook, Instagram, TikTok, Nextdoor, etc.)
  - option: Google search / online search
  - option: Google Maps / Google Business listing
  - option: Referral
  - option: Saw our truck, trailer or yard sign
  - option: Past or current customer
  - option: Other
[LABEL] Who referred you? (optional)
[FIELD input name="heardOther" type="text" placeholder=""]
[LABEL] Message
[FIELD textarea name="message" type="" placeholder=""]
[FIELD input name="smsConsent" type="checkbox" placeholder=""]
[LABEL] **Service texts (optional):** By checking this box, I agree to receive text messages from Clipped to Perfection at the mobile number I provided about my request and service, including replies to my inquiry, scheduling and appointment reminders, arrival and weather updates, job completion photos, invoices and payment reminders, and requests to review our service. Message frequency varies. Message and data rates may apply. Reply STOP to opt out at any time or HELP for help. Consent is not a condition of any purchase or service. Mobile information will not be shared with third parties or affiliates for marketing or promotional purposes. See our [Privacy Policy](privacy-policy.html) and [Terms of Service](terms-of-service.html).
[FIELD input name="smsMarketingConsent" type="checkbox" placeholder=""]
[LABEL] **Offers and seasonal reminders (optional):** By checking this box, I agree to receive occasional marketing text messages from Clipped to Perfection at the mobile number I provided, such as seasonal service reminders and special offers. Up to 4 messages per month. Message and data rates may apply. Reply STOP to opt out at any time or HELP for help. Consent is not a condition of any purchase or service.
[BUTTON] SEND MESSAGE

### Success page (success.html)

[BACKGROUND IMAGE: images/home3.webp]
# Message Sent Successfully!
Thank you for contacting **Clipped to Perfection** !
We've received your message and will get back to you as soon as possible.
We typically respond within 24 hours.
**Need immediate assistance?**
[(352) 212-5603](tel:3522125603)
[LINK/BUTTON: Back to Home -> index.html]
[LINK/BUTTON: View Our Work -> gallery.html]

## Appendix D - Titles and meta

### Home
- Title: Clipped to Perfection | Professional Lawn Care & Landscaping in Citrus County, FL
- meta description: Locally owned lawn care and landscaping company serving Citrus County, FL. Over 5 years of experience in residential and commercial property maintenance, hardscapes, sod installation, and more.
- meta og:type: website
- meta og:url: https://clippedtoperfection.com/
- meta og:title: Clipped to Perfection | Professional Lawn Care & Landscaping in Citrus County, FL
- meta og:description: Locally owned lawn care and landscaping company serving Citrus County, FL. Over 5 years of experience in residential and commercial property maintenance, hardscapes, sod installation, and more.
- meta og:image: https://clippedtoperfection.com/images/landscaping-1.webp
- JSON-LD:
```json
{
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "Clipped to Perfection",
      "image": "https://clippedtoperfection.com/logo.png",
      "@id": "https://clippedtoperfection.com",
      "url": "https://clippedtoperfection.com",
      "telephone": "+1-352-212-5603",
      "email": "clippedtoperfection@gmail.com",
      "priceRange": "$",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "1087 North Sloan Terrace",
        "addressLocality": "Lecanto",
        "addressRegion": "FL",
        "postalCode": "34461",
        "addressCountry": "US"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 28.8397,
        "longitude": -82.4821
      },
      "openingHoursSpecification": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday"
        ],
        "opens": "09:00",
        "closes": "17:00"
      },
      "areaServed": [
        "Citrus County",
        "Dade City",
        "Spring Hill",
        "Ocala",
        "Lecanto",
        "Crystal River",
        "Inverness"
      ],
      "description": "Locally owned lawn care and landscaping company serving Citrus County, FL. Over 5 years of experience in residential and commercial property maintenance, hardscapes, sod installation, and tractor work."
    }
```

### Gallery
- Title: Gallery - Clipped to Perfection | Our Work Portfolio

### Contact
- Title: Contact Us - Clipped to Perfection | Lawn Care & Landscaping

### Success
- Title: Message Sent - Clipped to Perfection

### Privacy Policy
- Title: Privacy Policy - Clipped to Perfection

### Terms of Service
- Title: Terms of Service - Clipped to Perfection

### Text Messaging Opt-In
- Title: Text Messaging Opt-In - Clipped to Perfection

## Appendix E - Legal page text (for reference; copy from the HTML files, not from here)

### Privacy Policy
[BACKGROUND IMAGE: images/home3.webp]
# Privacy Policy
*Last updated: December 11, 2026*
Clipped To Perfection LLC ("Clipped to Perfection," "we," "us," or "our") provides lawn care, landscaping, tree trimming, sod installation, land clearing, and hardscaping services in Citrus County, Florida and surrounding areas. This Privacy Policy explains what information we collect through clippedtoperfection.us (the "Website") and by text message, how we use it, and the choices you have.
## 1. Information We Collect
When you submit our contact form, call us, or text us, we collect the information you choose to give us:
- Name, email address, and mobile phone number
- Service address and the service you are interested in
- The contents of your message and any follow-up conversation
- Your text-message consent choices (service texts and, separately, marketing texts), with the date, time, and method you used to agree (website form, phone keypress, verbal, text, or written)
- Call recordings and call details (such as your phone number, call time, and voicemail) when you call us. Our greeting tells you the call may be recorded for quality and training.
- Photos of your property taken by our team when we quote or complete work, and photos you upload with a service request.
Like most websites, our Website and hosting provider may also automatically record basic technical data such as IP address, browser type, pages viewed, and referring page.
## 2. How We Use Your Information
- To respond to your inquiry and provide the services you request
- To schedule appointments and send service updates, reminders, job photos, invoices, payment reminders, and review requests
- To send seasonal reminders and offers, only if you separately agreed to marketing texts
- To review calls for quality and accuracy, and to add your contact details and request to our customer records
- To maintain customer records and manage our business
- To operate, secure, and improve the Website
- To comply with legal obligations
## 3. Text Messaging (SMS) Program
Clipped to Perfection sends text messages from (352) 436-6868 only to people who agree to receive them. You can agree by checking a consent box on our contact form, pressing 1 when prompted during a call, telling our team yes when asked on a call or in person, texting us first or texting START or YES, or accepting a service agreement, estimate, or invoice that includes a text consent statement. Service texts cover your inquiry and our services: replies and conversations, scheduling and reminders, arrival and weather updates, job photos, invoices and payment reminders, and review requests. Marketing texts (seasonal reminders and offers, up to 4 per month) are a separate choice and are sent only if you agree to them separately. We keep a record of when and how you agreed, including call recordings where consent was given on a call.
See every opt-in method, with examples, on our [Text Messaging Opt-In](/text-messaging) page.
- **Consent is optional.** It is not a condition of any purchase or service. You can contact us by phone or email instead.
- **Message frequency varies** based on your interaction with us.
- **Message and data rates may apply.**
- **Opt out anytime** by replying **STOP** . You will receive one confirmation message and no further texts. Reply **HELP** for help, or contact us using the details below.
- Carriers are not liable for delayed or undelivered messages.
**No mobile information will be shared with third parties or affiliates for marketing or promotional purposes.** Text messaging originator opt-in data and consent will not be shared with any third parties. We do not sell or share your SMS opt-in data or personal information with third parties for marketing purposes.
## 4. How We Share Information
We do not sell your personal information. We share information only as needed to run our business:
- **Service providers** that help us operate the Website, store form submissions, manage customer records, and deliver text messages, including our website hosting, form-processing, and text-message delivery providers and their telecommunications carriers. They may use your information only to perform services for us and not for their own marketing or promotional purposes.
- **Legal and safety reasons** , such as responding to a lawful request or protecting our rights.
- **Business transfers** , if our business is sold or reorganized, subject to this policy.
The sharing described above never includes your mobile number or SMS consent for third-party marketing purposes.
## 5. Cookies and Analytics
Our Website may use cookies and similar technologies for basic functionality and privacy-friendly traffic analytics, and may display Google reviews. You can control cookies in your browser settings.
## 6. Data Retention and Security
We keep your information for as long as needed to respond to you, provide services, and meet legal and accounting requirements. We use reasonable administrative and technical safeguards, but no method of transmission or storage is completely secure.
## 7. Your Choices
You may ask us to access, correct, or delete the personal information we hold about you, or to stop contacting you, by using the contact details below. To stop text messages, reply STOP at any time.
## 8. Children's Privacy
Our Website is intended for adults and is not directed to children under 13. We do not knowingly collect information from children.
## 9. Changes to This Policy
We may update this Privacy Policy from time to time. The "Last updated" date above shows when it was last revised.
## 10. Contact Us
**Clipped to Perfection**
1087 North Sloan Terrace, Lecanto, FL 34461
Phone: [(352) 436-6868](tel:3524366868)
Email: [contact@clippedtoperfection.us](mailto:contact@clippedtoperfection.us)

### Terms of Service
[BACKGROUND IMAGE: images/home3.webp]
# Terms of Service
*Last updated: December 11, 2026*
These Terms of Service ("Terms") of Clipped To Perfection LLC ("Clipped to Perfection") govern your use of clippedtoperfection.us (the "Website") and our text messaging program. By using the Website or opting in to text messages, you agree to these Terms and our [Privacy Policy](privacy-policy.html).
## 1. Our Services
Clipped to Perfection provides lawn care, landscaping, tree trimming and removal, sod installation, land clearing, and retaining wall and hardscaping services. Submitting the contact form is a request to be contacted. It does not create a contract. Pricing and scope are confirmed with you directly before any work begins.
## 2. Use of the Website
You agree to provide accurate information and not to misuse the Website, including by submitting false or unlawful content, attempting to disrupt or gain unauthorized access to it, or using it to send unsolicited messages. Website content is provided for general information and may change without notice.
## 3. Text Messaging Terms
Clipped to Perfection LLC ("Clipped to Perfection") sends text messages from [(352) 436-6868](tel:3524366868). There are two separate, optional programs, and you can join one, both, or neither.
- **Service texts:** replies to your service request (including a link to a short form), scheduling and appointment notices, your regular lawn day, on-the-way and job-complete notices (which may include job photos), estimates and quotes, invoices, receipts and payment reminders, and review requests.
- **Marketing texts:** occasional seasonal service reminders and special offers. We send marketing texts only to people who separately agree to receive them, up to 4 messages per month.
**How you can opt in.** We only text people who have agreed to receive texts in one of these ways:
- **Website form:** checking the unchecked service text box and/or the separate marketing text box on our contact form and submitting it with your mobile number.
- **Phone call keypress:** when you call us, our greeting says: "Thank you for calling Clipped to Perfection, lawn care and landscaping in Citrus County. This call may be recorded for quality and training. Press 1 to get text messages from Clipped to Perfection about your request, including a link to a short form. Message and data rates may apply. Reply STOP to opt out. Or stay on the line and we will connect you." Pressing 1 opts you in to service texts.
- **Verbal consent:** on a call or in person, our team may ask: "Can we text you at this number about your request and service, like scheduling, updates and invoices? Message frequency varies. Message and data rates may apply. Reply HELP for help or STOP to opt out at any time. Is that OK?" Saying yes opts you in to service texts. We record the date, time, and how you agreed. We only send marketing texts after a separate yes to marketing.
- **Texting us first:** texting our number with a question or request, or texting **START** or **YES** , opts you in to service texts about that conversation.
- **Written consent:** signing or accepting a service agreement, estimate, or invoice that includes a text message consent statement.
See every opt-in method, with examples, on our [Text Messaging Opt-In](/text-messaging) page.
After you opt in, we send a confirmation message that includes how to get help and how to opt out.
- **Consent is optional:** it is not a condition of purchasing any goods or services. You can contact us by phone or email instead.
- **Message frequency:** service texts vary based on your requests and scheduled work. Marketing texts are up to 4 per month.
- **Costs:** Message and data rates may apply, depending on your mobile plan.
- **Opt out:** Reply **STOP** at any time to stop all texts. You can also reply STOP, END, CANCEL, UNSUBSCRIBE, or QUIT, or ask our team. After you opt out, you will receive one confirmation message and no more texts unless you opt in again by replying **START** .
- Message frequency varies. Message and data rates may apply.
- **Help:** Reply **HELP** , call [(352) 436-6868](tel:3524366868), or email [contact@clippedtoperfection.us](mailto:contact@clippedtoperfection.us).
- **Carriers:** Carriers and their affiliates are not liable for delayed or undelivered messages.
- **Privacy:** Your information is handled as described in our [Privacy Policy](privacy-policy.html). No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. We do not sell or share your SMS opt-in data or personal information with third parties for marketing purposes.
## 4. Intellectual Property
The Website's text, logos, photos, and design belong to Clipped to Perfection or its licensors. You may not copy or reuse them without our written permission.
## 5. Disclaimers and Limitation of Liability
The Website is provided "as is" without warranties of any kind. To the fullest extent permitted by law, Clipped to Perfection is not liable for indirect, incidental, or consequential damages arising from your use of the Website. Nothing in these Terms limits liability that cannot be limited by law.
## 6. Governing Law
These Terms are governed by the laws of the State of Florida, without regard to conflict-of-law rules. Disputes will be handled in the state or federal courts located in Florida.
## 7. Changes
We may update these Terms from time to time. Continued use of the Website or text program after an update means you accept the revised Terms.
## 8. Contact Us
**Clipped to Perfection**
1087 North Sloan Terrace, Lecanto, FL 34461
Phone: [(352) 436-6868](tel:3524366868)
Alternate phone: [(352) 212-5603](tel:3522125603)
Email: [contact@clippedtoperfection.us](mailto:contact@clippedtoperfection.us)

### Text Messaging Opt-In
[BACKGROUND IMAGE: images/home3.webp]
# Text Messaging Opt-In
*Last updated: December 11, 2026*
Clipped To Perfection LLC ("Clipped to Perfection") sends text messages from [(352) 436-6868](tel:3524366868) only to people who agree to receive them. This page shows every way customers can opt in. Service texts and marketing texts are separate choices, and both are optional.
## 1. Website form
Our [contact form](/contact) has two optional checkboxes, one for service texts and a separate one for marketing texts. Both are unchecked by default, and the form can be sent without checking either one.
[IMG: images/sms/website-form-consent.png | alt: "Clipped to Perfection contact form showing two unchecked, optional text message consent checkboxes: service texts and marketing texts, with their full wording"]
Tap any image to view it full size.
[Open the contact form](/contact)
## 2. Phone call (press 1)
When you call (352) 436-6868, our greeting says:
> "Thank you for calling Clipped to Perfection, lawn care and landscaping in Citrus County. This call may be recorded for quality and training. Press 1 to get text messages from Clipped to Perfection about your request, including a link to a short form. Message and data rates may apply. Reply STOP to opt out. Or stay on the line and we will connect you."
Pressing 1 opts you in to service texts. We record the date, time and call. The first text you receive looks like this:
> "Clipped to Perfection: Thanks for calling! To help us get started, tell us a little about you and your property here: https://go.clippedtoperfection.us/f/... Msg frequency varies. Msg & data rates may apply. Reply HELP for help, STOP to opt out."
## 3. Verbal consent
On a call or in person, our team uses this script:
> "Can we text you at this number about your request and service, like scheduling, updates and invoices? Message frequency varies. Message and data rates may apply. Reply HELP for help or STOP to opt out at any time. Is that OK?"
A yes opts you in to service texts, and we record the date, time and team member. Marketing texts need a separate yes.
## 4. Text to opt in
Text **START** or **YES** to [(352) 436-6868](sms:+13524366868). You will receive this confirmation:
(352) 436-6868
START
Clipped to Perfection: You are subscribed again to texts about your service. Msg frequency varies. Msg & data rates may apply. Reply HELP for help, STOP to opt out.
## 5. Paper form
Service agreements and estimates can include a text consent section like this sample. Both boxes are unchecked and optional.
[IMG: images/sms/paper-consent-sample.png | alt: "Sample text message consent section on a Clipped to Perfection service agreement: mobile number line, unchecked service texts box, separate unchecked marketing texts box up to 4 per month, signature and date lines, and Terms and Privacy Policy links"]
## 6. QR code
Our flyers and door hangers can carry a QR code that opens [clippedtoperfection.us/contact](/contact). Text consent is chosen on the form itself.
[IMG: images/sms/qr-flyer-sample.png | alt: "Sample Clipped to Perfection flyer with a QR code that opens clippedtoperfection.us/contact and the line: Scan to request service. Text consent is optional and chosen on the form."]
Message frequency varies. Message and data rates may apply. Reply **HELP** for help or **STOP** to opt out at any time. Consent is not a condition of purchase. See our [Terms of Service](/terms-of-service) and [Privacy Policy](/privacy-policy).
