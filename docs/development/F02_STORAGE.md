# F02 object storage foundation

Status: local implementation through stage 4, awaiting review. No Cloudflare
account, R2 bucket, credential, upload or externally readable object exists.

## Contract and ownership

Application-facing code uses the vendor-neutral `ObjectStorage` contract and
`ObjectStorageReference`. References contain an object key and a `private` or
`public` classification, never a credential or provider URL. The test fake lives
under `tests/fakes` and is not imported by runtime code.

Payload uses the official `@payloadcms/storage-s3` 3.93.0 adapter, matching
Payload 3.93.0. The adapter uses R2's S3-compatible endpoint with
server-mediated signed downloads and local storage disabled. No S3 ACL parameter
is configured because R2 does not implement the complete S3 ACL feature set.
Privacy comes from a non-public bucket, bucket-scoped credentials and Payload
access control. Client uploads, `public-read`, direct public URLs and
`disablePayloadAccessControl` are not enabled. Media collection access remains
deny-all until F04 authorization.
The `public` classification reserves future editorial intent; it does not grant
public read or upload access in this stage.

## Environment isolation

Each environment must supply its own values for:

- `R2_ENVIRONMENT`
- `R2_BUCKET`
- `R2_ENDPOINT`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`

`R2_ENVIRONMENT` must equal `APP_ENV`. The adapter prefixes every Media object
with `<environment>/media`, while the neutral key contract adds a
`private`/`public` segment and refuses traversal or a key for another environment.
This is defense in depth against key confusion; it does not replace provider
isolation. Development, Staging and Production require distinct private buckets
and distinct bucket-scoped credentials. A credential must not have access to a
bucket belonging to another environment. Production values belong only in the
Production secret store and must never be copied into Preview or local settings.

R2 buckets must deny anonymous access and must not have an R2.dev or custom
public domain enabled. Signed URLs use `R2_ENDPOINT`, the account S3 API endpoint;
no public hostname is accepted or configured. CORS upload rules are unnecessary while
client uploads remain disabled. When F04 later authorizes CMS access, server-side
file type, size, authorization and signed-download lifetime controls require a
separate review before uploads are enabled.

## Verification boundary

Unit tests exercise the contract using an in-memory fake, both visibility
classes, path traversal, cross-environment keys, environment mismatch, canonical
R2 endpoints and secret redaction. Production build and smoke checks continue to
run without CMS/storage credentials because the dormant public application does
not load Payload config. Real put/get/delete, R2 permissions, CORS, signed URLs,
large upload behavior and environment-specific provider IAM remain untested until
separate buckets and credentials are provisioned with explicit approval.
