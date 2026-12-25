# Study Vault catalogue

The catalogue in `catalog/resources.json` lists **only approved** resources. Actual files remain in Google Drive, never in this repository. The `schemaVersion` field is currently `1`.

## Admin workflow

1. Review a submitted file or link in the main application. Check that it belongs in the library and contains no sensitive information or unwanted content.
2. For file uploads, move or copy the accepted file to the organised Google Drive location and configure **Viewer** sharing for intended students. Verify the final Drive URL works using an account without Drive-owner permissions.
3. Add one record to `catalog/resources.json` using the format documented below. Keep the `id` stable and unique. Credit the uploader by their approved display name only (no email, student ID or roll number).
4. Open a pull request, run `node scripts/validate-catalogue.mjs`, review and merge after approval.
5. The public website can fetch the catalogue server-side with a cache. Treat it as public information; there must be no secrets, private submissions, pending file IDs or private Drive links.

## Record example (illustrative; do not add until approved)

```json
{
  "id": "maths-sem1-notes-001",
  "title": "Unit 1 notes",
  "semester": 1,
  "subject": "Mathematics",
  "category": "NOTE",
  "driveUrl": "https://drive.google.com/file/d/REPLACE_WITH_APPROVED_FILE_ID/view",
  "uploaderName": "Example contributor",
  "approvedAt": "2026-12-25T00:00:00.000Z"
}
```

The example above is **not** a valid resource link and must not be published unchanged.

## Reader integration

For a public repository, use the raw file at `https://raw.githubusercontent.com/Jiit-toppers/study-vault/main/catalog/resources.json` with a bounded timeout, schema validation, and a server-side revalidation cache. Keep an empty or last-good fallback on API errors. If the organisation repository is private, use a server-side GitHub token with **Contents: read** access instead; never expose that token in client JavaScript. Changes in the fork are not reflected in the organisation's URL until merged upstream.

**Important:** approving in the application's database and publishing a catalogue entry are separate steps until an automated, audited sync is implemented. Do not assume approval alone adds a JSON entry.
