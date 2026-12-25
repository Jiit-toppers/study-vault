# Study Vault

Public catalogue of approved JIIT Toppers study resources. Actual files live in Google Drive, not GitHub.

## Admin workflow

Review the file, verify its sharing permissions and obtain permission to publish the uploader's display name. Create a local JSON file containing one resource object matching [the schema](schema/resource.schema.json). Do not commit private submissions or credentials.

```sh
node scripts/add-resource.mjs approved-resource.json
node scripts/validate-catalogue.mjs
node --test scripts/catalogue-validation.test.mjs
```

Use a unique stable ID and a direct Google Drive file or Google Docs link. Folder links are not supported by the entry validator. Review the catalogue diff and submit a PR for approval. The command does not upload files, verify sharing permissions or publish to GitHub automatically.

Website readers: see [catalogue documentation](docs/CATALOGUE.md). The public catalogue is [catalog/resources.json](catalog/resources.json).
