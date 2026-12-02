# Cyber Response: Twitter, July 2020

A phone-friendly walkthrough of the July 2020 Twitter account takeover, built for Jacob Smith's CSEC 111 final presentation at the College of Western Idaho. The audience scans a QR code during the talk and steps through the incident, making the calls responders faced.

Live page: https://barbarysmith.github.io/cyber-response/

## How it's built

- Plain HTML, CSS and JavaScript. No frameworks, trackers or outside requests.
- Every fact on the page links to one of three public sources: the NYDFS Twitter Investigation Report (2020), Twitter's July 30, 2020 incident update, and the U.S. Department of Justice sentencing release (2023).
- Interpretation and recommendations are labeled **Analysis** so they aren't confused with the documented record.
- The masked presenter image is a fictional character from the presentation's opening video.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure, sources list |
| `app.js` | The six case steps, choices, feedback and debrief |
| `style.css` | Layout and styling (phone first) |
| `transmission.webp` | Character image |
| `.nojekyll` | Tells GitHub Pages to serve files as-is |

## Editing a step

Each step in `app.js` has `records` (fact plus source ID), a `term`, a question (`ask`) and `choices` with feedback. Keep every record tied to a source, and mark interpretation with `analysis: true`.
