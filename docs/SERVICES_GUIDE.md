# Editing photography services

Open `src/config/services.ts`. Each `category({ ... })` block describes a subject a visitor can ask about. The initial catalog accepts requests for discussion and makes no claims of confirmed availability. Sports is a hidden example. The studio can keep or remove any category after reviewing its scope.

## Change availability

| Desired behavior | Fields |
| --- | --- |
| Discuss a request, with availability still to be checked | `published: true, status: 'inquiry'` |
| Accept booking inquiries for an owner-confirmed offering | `published: true, status: 'bookable'` |
| Keep a record of a planned offering | `status: 'planned'` |
| Keep a visual reference outside the inquiry catalog | `status: 'inspiration'` |
| Reserve a future offering | `status: 'future'` |
| Disable a service | `status: 'disabled'` or `published: false` |

Published defaults to true unless set explicitly. Only the first two statuses produce service pages and inquiry choices. A booking inquiry still requires a quotation and confirmation. Gallery images have their own rights and publication flags. Disabling a service leaves its separately published photographs in place.

## Edit a category

1. Keep the lowercase `id` stable. It is the URL slug, the inquiry value and the default collection slug. Use `order` for display order and `featured` for highlighting. The special `custom` entry accepts free text and the `undecided` ID is reserved.
2. Change `name`, `description` and `detail` in plain language. A specific `seo` object can override the default page title and summary. Add only confirmed `regions` or leave the array empty. Set `featuredImage` to a published photo ID or allow the first matching photo to be used. Set `gallery` to override the related collection.
3. Add an event or ceremony by placing its exact display name in `occasions`. Visitors may also choose Other or leave this blank. Keep `unconfirmed` items out of the selectable list. Only after confirming support, move the item from `unconfirmed` into `occasions`. Review specialist requirements and permissions, particularly for newborns, maternity, children, destination work and private ceremonies.
4. Set `requirements: true` to show the optional field for event rules or cultural guidance. Use `culturalNotes` to mention consent, site restrictions or other practical considerations. Avoid asking for personal beliefs or sensitive family details.
5. Choose `moods` by ID from `src/config/moods.ts`. Set `prompt` to the short question shown above the shoot planner. It is also the hint for the optional coverage field.
6. To add a new category, copy a complete block and change the fields above. Add related photographs and a collection if appropriate. Check feature and style links when changing an existing ID. Keep video and drone work unpublished until the owner verifies availability and rights. A future video catalog will need media-specific copy, preview assets and a corresponding inquiry workflow.

## Try an inquiry locally

Set contact details only in `src/config/business.ts`. Use an international WhatsApp number with country code and no local trunk prefix. Use an owner-controlled number for live checks. The form allows copying a message when WhatsApp is unavailable. Name and category are required. A custom or Other selection also needs a short description. A blank date means the customer is undecided.

Start the site with `npm run dev`, open `/services/weddings/`, choose an occasion and a suggested style, then use **Start an inquiry**. Check both selections in the form, switch to another category and verify that irrelevant details disappear from the copied message. Try an unlisted request at `/contact/?service=custom`. Link directly using `/contact/?service=weddings&mood=warm&occasion=Poruwa%20ceremony`. Only link with published category IDs, known style IDs and public occasion names. Never put client information in a link.

The site remembers only the selected service and style in the tab for this workflow. The draft stays in the form until the visitor copies it or opens a prefilled WhatsApp link. Sending occurs in WhatsApp. Use `npm run verify` and `npm run test:e2e` to catch mismatched configuration, broken links or regressions before publishing.
