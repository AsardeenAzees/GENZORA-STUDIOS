# Genzora Studios launch checklist

Keep the site in preview until the owner approves publication. Record the reviewed commit, reviewer, date and remaining risks privately.

## Owner review

- [ ] Confirm brand spelling and legibility from favicon to full lockup. Check trademark availability, registration, commercial obligations, domain and social handles. This project provides no legal clearance.
- [ ] In `src/config/business.ts`, enter the verified international WhatsApp number and canonical HTTPS origin without a trailing slash. Check each published profile, contact method, region, biography and FAQ.
- [ ] Review `src/config/services.ts` using the [services guide](SERVICES_GUIDE.md). Reserve `bookable` for confirmed offerings. Check ceremony terminology and venue restrictions. Keep unverified pricing, testimonials, specialist work, films and analytics hidden. Leave audio off unless rights, credits and accessible controls are verified.
- [ ] Replace sample work with approved originals where possible. Check ownership, labeling, licenses, attribution, captions, crops and alt text in `src/config/photos.json`. Confirm permissions for people, property, minors, private events and sacred spaces. Retain evidence privately.
- [ ] Inspect Git history, `public/` and `dist/` for secrets, unapproved files, private galleries and location metadata. A hidden gallery link cannot protect public files. Check the privacy notice against actual storage, hosting and third-party contact behavior.

## Customer testing before launch

- [ ] Invite a small group of willing adults across age groups, backgrounds and device types. Obtain consent, allow withdrawal and use fictional inquiry details. Keep anonymous notes. Avoid collecting personal, religious or client information.
- [ ] Show the logo briefly. Ask for its pronunciation and business category. After an unrelated task, ask for the name and spelling unaided.
- [ ] Observe without coaching as each person finds relevant photos, identifies available services, chooses a mood and occasion or custom request, and opens a WhatsApp draft. Use an owner-controlled destination and stop before sending. Ask what they think has been booked.
- [ ] Ask about image quality, motion, speed, professionalism and trust. Record completion, hesitation and errors. Revise confusing steps and repeat affected tasks. Record only observed results.

## Release and verification

- [ ] Review the [QA report](QA_REPORT.md), dependencies, keyboard navigation, reduced motion, image fallbacks and mobile behavior on real devices. Verify the message, contact destination, copy fallback and absence of an automatic reservation.
- [ ] After review, set `approvals.business` and `approvals.media` to true. Follow [deployment instructions](DEPLOYMENT.md) for local checks, launch validation, CI and branch-specific publishing. Keep preview URLs unindexed.
- [ ] Confirm the deployed commit, HTTPS, CSP, 404 status, public indexing, canonicals, structured data and social previews. Verify Search Console, submit the sitemap and review Business Profile eligibility. Keep a known working version available for rollback.
