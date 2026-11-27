# Portfolio site

Zubair Raofi's personal portfolio. Plain HTML, CSS and a little JavaScript, with no build step.

## Files

```
index.html                 The whole page (about, projects, certs, skills, contact)
css/styles.css             All styling. Colors and fonts are set at the top in :root
js/main.js                 Contact form and the "Screenshot coming" boxes
api/contact.js             Sends contact-form messages to your inbox (Vercel function + Resend)
assets/screenshots/        Project screenshots (PNG, about 1600x1000)
assets/resume/             Zubair_Raofi_Resume.pdf, the file behind "Download resume"
```

## Common edits

- **Add a screenshot:** save it in `assets/screenshots/` with the file name used in `index.html`. Until then the page shows a "Screenshot coming" box.
- **Update the resume:** replace `assets/resume/Zubair_Raofi_Resume.pdf` with a new file of the same name.
- **Pass a cert:** in the Certifications section, change the pill text to `Passed` and the target line to the date you passed.
- **Add a project:** copy one `<article class="project">` block and edit it.

## Preview on your computer

Open `index.html` in a browser, or run `python3 -m http.server 8000` in this folder and go to http://localhost:8000.

## Contact form

No email address or phone number is in this code. The form posts to `/api/contact`, which emails the message to you through Resend. It needs two environment variables in Vercel (Project > Settings > Environment Variables):

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | An API key from your Resend account |
| `CONTACT_TO_EMAIL` | Where messages go. On Resend's free plan this must be your Resend account email |

Hit Reply on a message and it goes back to the visitor. A hidden spam-trap field quietly drops most bot submissions.

## Hosting

Vercel Hobby (free) runs both the static page and the `api/` function. Cost: $0 a month. Resend's free plan covers 100 emails a day.
