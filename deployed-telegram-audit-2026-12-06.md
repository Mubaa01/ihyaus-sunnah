# Deployed Telegram research audit — 2026-12-06

Verified sources:

- https://ihyau.netlify.app/
- https://ihyau.netlify.app/research
- https://ihyau.netlify.app/api/research?status=published
- https://ihyaus-sunnah-2.onrender.com/api/research?status=published
- https://ihyau.netlify.app/robots.txt

Findings:

- The deployed homepage and `/research` route are reachable.
- The deployed `/research` page renders 0 works, 0 authors, and 0 PDFs.
- The deployed Netlify API proxy `/api/research?status=published` returns `success: true` and Telegram-backed records, so the data/API service is reachable through Netlify.
- The local frontend source `.env.local` contains `VITE_API_URL=http://localhost:4000/api` and `VITE_BASE_URL=http://localhost:4000/api`.
- The frontend public redirects contain `/api/* https://ihyaus-sunnah-2.onrender.com/api/:splat 200`, so production should use a relative `/api` base to use the Netlify proxy.
- MongoDB contains six Telegram research records with Telegram file IDs and `application/pdf` metadata, but their `pdfUrl` values are null.
- A read-only Telegram API test succeeded for one stored record: `getFile` returned HTTP 200 and `documents/file_220`; the Telegram file endpoint returned HTTP 200 with `application/octet-stream` and 1,005,580 bytes.
- Telegram webhook status is empty (polling-compatible), with zero pending updates and no reported error.

Planned approved repair:

1. Make production API resolution use `/api` when the configured value is localhost or absent, preserving localhost for development.
2. Backfill only missing Telegram research `pdfUrl` values to `/api/research/<id>/telegram-url` while preserving Telegram IDs and all document metadata.
3. Verify counts and syntax/build results.
