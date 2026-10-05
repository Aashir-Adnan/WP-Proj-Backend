# SchröSite Backend — UBS API Framework instance

The API server for **[SchröSite](https://github.com/Aashir-Adnan/WP-Proj-Frontend)**, an AI web-page generator. It's built on the **UBS API Framework**, Granjur's configuration-driven Node.js/Express server. In this framework every endpoint is a declarative **API object**, and one middleware pipeline handles routing, versioning, platform checks, encryption, auth, permissions, parameter validation, SQL execution, pagination and the response format.

What this project adds on top of the framework:

| Feature | Endpoint | Implementation |
|---------|----------|----------------|
| **AI page generation** | `POST /api/gen/code` | `Middleman_Objects/openAi.js`: asks OpenAI **gpt-4.1** for a standalone HTML page with inline CSS/JS |
| **Saved sites** | `/api/crud/saved_site` | Page HTML, title, owner, thumbnail attachment, cumulative rating, rating count |
| **Ratings** | `/api/crud/rating/logs` | One row per (user, site) rating |
| **Google sign-up / login** | `/api/ext/sign/up` | Creates or looks up a user from a Google/Firebase token |
| **Thumbnails** | `/api/get/file/url/local`, `/upload`, `/api/get/file` | Signed upload URL → multer disk storage → `attachments` row |

Everything else (users, roles, permissions, devices, OTP, notifications, platforms/versions, payments, security logs) comes with the framework.

---

## Table of contents

- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [How a request is routed](#how-a-request-is-routed)
- [The middleware pipeline](#the-middleware-pipeline)
- [API objects](#api-objects)
  - [CRUD object](#crud-object)
  - [Standalone object](#standalone-object)
  - [Config reference](#config-reference)
  - [Object rules](#object-rules)
- [Project-specific APIs](#project-specific-apis)
- [Built-in API families](#built-in-api-families)
- [List queries: paging, sorting, filtering](#list-queries-paging-sorting-filtering)
- [Response format](#response-format)
- [File uploads](#file-uploads)
- [Security features](#security-features)
- [Database layer](#database-layer)
- [Scripts & tooling](#scripts--tooling)
- [Directory structure](#directory-structure)
- [Development best practices](#development-best-practices)
- [Known limitations](#known-limitations)

---

## Quick start

```bash
git clone https://github.com/Aashir-Adnan/WP-Proj-Backend.git
cd WP-Proj-Backend
npm install
cp sample_env .env          # fill in DB, SECRET_KEY, email, OPENAI_API_KEY, …
npm start                   # nodemon index.js → http://localhost:3000
```

Requires **Node.js 18+** and **MySQL** (PostgreSQL is supported through `DB_TYPE`). A second "security" database holds the audit and error logs.

Test the generator:

```bash
curl -X POST http://localhost:3000/api/gen/code \
  -H 'Content-Type: application/json' \
  -d '{"phrase":"a minimalist pomodoro timer"}'
```

---

## Environment variables

Based on `sample_env`, plus what the project code reads:

| Group | Variables |
|-------|-----------|
| Server | `PORT` (or `SERVER_PORT`), `NODE_ENV`, `LOG_MESSAGES` |
| Encryption / JWT | `SECRET_KEY` |
| Main DB | `DB_TYPE` (`mysql`/`mysql2`/`postgres`), `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PW`, `DB_DATABASE`, `DB_TIMEZONE` |
| Security DB | `SECURITY_DB_HOST`, `SECURITY_DB_PORT`, `SECURITY_DB_USER`, `SECURITY_DB_PW`, `SECURITY_DB_DATABASE`, `SECURITY_DB_TIMEZONE` |
| Email (OTP, notices) | `EMAIL_USER`, `EMAIL_PASS` (Gmail App Password) |
| **OpenAI** | `OPENAI_API_KEY` (**required** for `/api/gen/code`) |
| AWS S3 (optional) | `S3_ACCESS_KEY`, `S3_SECRET_ACCESS_KEY`, `S3_REGION` |
| Payments (framework, optional) | `STRIPE_*`, `KUICKPAY_*`, `AUTHORIZE_NET_*`, `APP_URL` |

---

## How a request is routed

There are **no hand-written routes**. On startup `requireAllJSFiles('Src/Apis')` loads every API file, and each one registers a `global.<Name>_object`. All `/api/*` traffic goes to `middlewareHandler`, which finds the object from the URL:

```
/api/<a>/<b>/<c>  →  Capitalize(a) + Capitalize(b) + Capitalize(c) + "_object"
```

| URL | Resolved object |
|-----|-----------------|
| `/api/gen/code` | `GenCode_object` |
| `/api/crud/saved_site` | `CrudSaved_site_object` |
| `/api/crud/rating/logs` | `CrudRatingLogs_object` |
| `/api/ext/sign/up` | `ExtSignUp_object` |
| `/api/get/file/url/local` | `GetFileUrlLocal_object` |

For CRUD objects, the **HTTP method picks the operation**: `POST` → Add, `GET` → List (or **View** when `?id=` is present), `PUT` → Update, `DELETE` → Delete.

---

## The middleware pipeline

`Services/Middlewares/config.js` defines three stages that run in order for every request. Each step receives `(req, res, decryptedPayload, apiObject, payload)`.

| Stage | Step | What it does |
|-------|------|--------------|
| **PreProcessing** | `getApiObjectHandler` | Resolves the global object and deep-merges it with its `templateName` template (e.g. `Crud_Template`) |
| | `handleVersionCheckingHandler` | Picks the `versionData` entry that matches the client's version (`"*"` = any) |
| | `apiGeneratorHandler` | When `utilityFunctions.crudFunction === "crudApiGenerator"`, expands the CRUD object for this method (`Src/HelperFunctions/ApiObjectsGenerator.js`) |
| | `platformConfigHandler` | Chooses the `platform[]` config for the calling platform/IP. Unsupported platforms get a `400`. |
| | `encryptionHandler` | When `communication.encryption` is on, decrypts the platform-encrypted body. Otherwise the plain body is used. |
| | `requestMethodValidator` | Wrong HTTP method gets a `405` |
| **Processing** | `execReqProcessFuncs` | Request pre-processors, e.g. `selectFilter` (builds WHERE clauses from `filter_*` params) |
| | `accessTokenValidator` | When `verification.accessToken` is on, validates the JWT |
| | `otpVerificationHandler` | When `verification.otp` is on, checks the OTP |
| | `permissionHandler` | Checks `requestMetaData.permission` against the user's role permissions |
| | `fileHandlerExecutor` | Runs the file-handling hooks |
| | `parameterValidator` | Validates the `parameters` definitions (required fields, types, sources) |
| | `queryResolverHandler` | Fills `{{placeholders}}` in `queryPayload[op]` and runs it on `database`, with pagination |
| **PostProcessing** | `preProcess` / `postProcessHandler` | Runs `postProcessFunction` (e.g. `genCode`) and payload functions |
| | `responseSender` | Sends the standard envelope, encrypted if required |

A `finally` block nulls out the large request objects afterwards (and runs `global.gc()` in development when it's exposed).

---

## API objects

### CRUD object

```js
const parameters = require('./CRUD_parameters');

global.CrudSaved_site_object = {
  versions: { versionData: [{ "*": { steps: [{
    platform: [{
      supported: ['*'],
      config: {
        features:      { multistep: false, parameters: true, pagination: true },
        communication: { encryption: false },
        verification:  { otp: false, accessToken: false },
      },
    }],
    data: {
      parameters,
      apiInfo: {
        query: {
          queryNature:  { Add: "INSERT", Update: "UPDATE", View: "SELECT", Delete: "DELETE", List: "SELECT" },
          queryPayload: {
            List:   async (req, p) => "SELECT … FROM saved_site JOIN users …",
            View:   async (req, p) => "SELECT … WHERE site_id = {{id}}",
            Update: async (req, p) => "UPDATE saved_site SET … WHERE site_id = {{id}}",
            Delete: async (req, p) => "UPDATE saved_site SET status='inactive' WHERE site_id = {{id}}",
            database: "mainDb",
          },
        },
        utilityFunctions: { callbackFunction: null, payloadFunction: [], crudFunction: "crudApiGenerator" },
        postProcessFunction: null,
      },
      requestMetaData: {
        requestMethod: { Add: "POST", View: "GET", Update: "PUT", Delete: "DELETE", List: "GET" },
        permission: false,
        pagination: { pageSize: 10 },
      },
    },
    response: { successMessage: "…", errorMessage: "…" },
  }]}}]},
};
```

### Standalone object

`GenCode_object` has no SQL. All of its work happens in a `postProcessFunction`:

```js
global.GenCode_object = { versions: { versionData: [{ "*": { steps: [{
  config: { features: { parameters: true, pagination: false },
            communication: { encryption: false },
            verification: { otp: false, accessToken: false } },
  data: {
    parameters: { fields: [] },
    apiInfo: { query: { queryNature: "", queryPayload: null, database: "projectDB" },
               utilityFunctions: { callbackFunction: null, payloadFunction: [] },
               postProcessFunction: genCode },              // ← calls OpenAI
    requestMetaData: { requestMethod: "POST", permission: null },
  },
  response: { successMessage: "Code generated successfully!", errorMessage: "…" },
}]}}]}};
```

### Config reference

| Key | Meaning |
|-----|---------|
| `features.multistep` | Multi-step flows (e.g. OTP step 1 → step 2) |
| `features.parameters` | Turns on parameter validation |
| `features.pagination` | Pages List queries (`page_no`, `page_size`) |
| `communication.encryption` | `false`, or `{ platformEncryption: true }` for AES-encrypted bodies |
| `verification.accessToken` | Requires a valid JWT in the `accesstoken` header |
| `verification.otp` | Requires OTP verification |
| `requestMetaData.permission` | Permission name(s) to check (`insert_x`, `view_x`, …) or `false` |
| `queryPayload` | SQL string or `async (req, payload) => sql` per operation. `{{name}}` placeholders are filled from the request. |
| `postProcessFunction` | `async (req, payload) => result`. Its return value becomes `payload.return`. |

### Object rules

- Names follow `PascalPath_object`, e.g. `CrudSaved_site_object`.
- New APIs go in **`Src/Apis/ProjectSpecificApis/`**.
- Each file assigns exactly **one** `global.X_object`.
- `Review_Prompt.md` holds a prompt for an automated reviewer that checks API files against these rules (used with `Services/SysScripts/AgentScripts/review.js`).

---

## Project-specific APIs

### `POST /api/gen/code`

Body: `{ "phrase": "a cat gallery with search" }`

`genCode()` builds this prompt:

> Create a complete standalone HTML page with inline JS and CSS. Runnable directly in a browser; output ONLY the HTML; use completely free APIs that do not require keys; no emojis; use made-up data for charts. User request: *phrase*

It calls `client.chat.completions.create({ model: "gpt-4.1", temperature: 0.7 })` and returns `{ success: true, html }`, or `{ success: false, error }` on failure. An empty phrase is rejected.

### `/api/crud/saved_site`

| Op | Method | Notes |
|----|--------|-------|
| List | `GET` | Joins `users` for `users_username`. Returns `table_count` for paging. Supports sorting (e.g. `sort_by=savedSite_cumulativeRating`) and `filter_*_and` filters. |
| View | `GET ?id=` | One site |
| Add | `POST` | `savedSite_pageName`, `savedSite_reactContent`, `savedSite_ownerId`, `savedSite_cumulativeRating`, `savedSite_ratingCount`, `savedSite_attachmentId` |
| Update | `PUT` | Update the rating totals |
| Delete | `DELETE` | Soft delete (`status='inactive'`) |

Response field aliases follow `<table>_<camelColumn>`: `savedSite_id`, `savedSite_pageName`, `savedSite_reactContent`, `savedSite_cumulativeRating`, `savedSite_ratingCount`, `savedSite_ownerId`, `savedSite_attachmentId`.

### `/api/crud/rating/logs`

| Op | Method | Body / query |
|----|--------|--------------|
| Add | `POST` | `{ user_id, site_id }` |
| List | `GET` | `?user_id=&site_id=` (has this user rated this site?) |

### `/api/ext/sign/up`

`Src/Apis/GeneratedApis/External_SignUp/Custom_Objects/extSignUp.js` takes a Google/Firebase ID token and creates or looks up the user. It returns `payload.return.insertId`, which the frontend uses as `userid`.

---

## Built-in API families

Generated by the framework, under `Src/Apis/`:

| Folder | Contents |
|--------|----------|
| `ProjectSpecificApis/Crud_Objects/` | CRUD for `attachments`, `departments`, `designations`, `device_otp`, `dynamic_attachments`, `notifications`, `permissions`, `platform_versions`, `platforms`, `roles`, `roles_designations_department`, `saved_site`, `ratings`, `user_device_notifications`, `user_devices`, `user_role_designation_permissions`, `user_roles_designations_department`, `users`, `versions` |
| `ProjectSpecificApis/Dropdown_Objects/` | `<table>_dropdown` id/label lists for selects |
| `ProjectSpecificApis/Grouped_Objects/` | Grouped CRUDs (parent + children in one call) for attachments, ratings, saved_site, user_devices, users |
| `ProjectSpecificApis/Security_Objects/` | CRUD and dropdowns for `crash_log`, `email_log`, `error_log`, `security_log`, `user_devices` on the security DB |
| `GeneratedApis/Login/` | Login with password, login with OTP, forgot password |
| `GeneratedApis/FileHandling/` | `getFile`, `getFileUrlLocal`, `getFileUrlS3` |
| `GeneratedApis/External_SignUp/` | Social sign-up |
| `Templates/` | `Crud_Template`, test templates |

Helper hooks live in `Src/HelperFunctions/`: pre-processors (`selectFilter`, `signUpVerif`, payment-method routing for Stripe, KuickPay and Authorize.net/Chase), post-processors (login, forgot password, plan upgrade/downgrade, invoices) and payload functions (dashboard counts).

---

## List queries: paging, sorting, filtering

| Query param | Example | Effect |
|-------------|---------|--------|
| `page_no`, `page_size` | `1`, `50` | Pagination (needs `features.pagination`) |
| `sort_by`, `sort_order` | `savedSite_cumulativeRating`, `DESC` | ORDER BY on an alias, mapped back to the column with `getColumnNameFromMapper` |
| `filter_columns_and` | `["saved_site.page_name","users.username"]` | Columns for AND filters (JSON) |
| `filter_values_and` | `encodeURIComponent('["%cat%","%ali%"]')` | Values (JSON, URI-encoded) |
| `filter_conditions_and` | `["LIKE","LIKE"]` | Operators (`=`, `LIKE`, `>`, …) |
| `id` | `42` | Switches a GET into **View** |

---

## Response format

Every endpoint goes through `Services/SysFunctions/response.js`:

```json
{
  "status": 200,
  "message": "Code generated successfully!",
  "payload": {
    "return": { "success": true, "html": "<!DOCTYPE html>…" }
  }
}
```

List responses include the rows (with `table_count`) under `payload.return`. Errors use the object's `errorMessage` and are also written to the security DB's `error_log` with an error code (`E50` object not found, `E51` unsupported platform, `E52` wrong method, …).

---

## File uploads

1. `GET /api/get/file/url/local` creates an `attachments` row and returns `payload.uploadUrl`, which carries a file token.
2. `POST /upload?…token…` with field `file`. `validateFileToken` resolves the `attachmentId`, and multer stores the file under `Uploads/` as `<timestamp>-<name>`. The `attachments` row is updated with the name, type, size and link.
3. `GET /api/get/file?step=1&attachmentId=<id>` streams the file back.

S3 is supported too (`getFileUrlS3`, `generateUploadUrl.js` with `@aws-sdk/s3-request-presigner`).

---

## Security features

Applied by `Src/Config/Security/securityConfig.js` and the middleware:

- **helmet**, **CORS** and **body-parser** limits
- **Rate limiting** (`express-rate-limit`): 100 requests/min per session or IP. Rejected requests are logged to `security_log`.
- A request log written to `requests.log`
- **JWT** access tokens (`jsonwebtoken`), with near-expiry refresh helpers
- **Platform encryption**: AES (`crypto-js`), with a key made from the access token plus the platform private key
- **OTP** generation and verification over email (`otp-generator`, `nodemailer`)
- **Role → designation → department → permission** RBAC
- Passwords hashed with **argon2** / **bcrypt**

---

## Database layer

`Services/Integrations/Database/`:

| File | Role |
|------|------|
| `DatabaseFactory.js`, `BaseDatabase.js`, `implementations/{MySQL,MySQL2,PostgreSQL}Database.js` | Swappable drivers (`DB_TYPE`) |
| `ConnectionManager.js`, `projectDb.js`, `securityDB.js` | Pools for the main and security DBs |
| `queryBuilder.js`, `queryExecution.js`, `executeQueryWithPagination.js` | Placeholder filling, execution, paging |
| `TransactionManager.js` | Begin/commit/rollback |
| `SchemaAdapter.js`, `databaseAbstraction.js` | Dialect-specific DDL/DML (truncate, FK toggles, table listing) |
| `Errorlog.js` | Writes `error_log` rows and sends the error response |

---

## Scripts & tooling

| Script | Purpose |
|--------|---------|
| `Services/SysScripts/instantiateProject.js` | Interactive bootstrapper. It reads the DB schema, generates CRUD, dropdown and grouped objects plus `CRUD_parameters` for every table, and seeds basic permissions (`list/add/update/delete/view/export/filter/sort/search`). It can also truncate the DB. |
| `Services/SysScripts/DatabaseScripts/dbHelpers/*` | Schema fixers: add auto-increment, columns, unique keys, metadata keys; sanitize the DB |
| `Services/SysScripts/ServerScripts/ApiScripts/*` | API structure and documentation generation (`doc.js`) |
| `Services/SysScripts/AgentScripts/review.js` | LLM review of API files against `Review_Prompt.md` |
| `doc.js` (root) | Builds API documentation from the loaded objects |

---

## Directory structure

```
WP-Proj-Backend/
├── index.js                # Express bootstrap, /upload, dynamic routes
├── dynamicRoutes.js        # /api → middlewareHandler
├── env.js, imports.js, doc.js
├── sample_env
├── Review_Prompt.md
├── Services/
│   ├── Integrations/       # Database/, FileHandling/, Mailer/
│   ├── Middlewares/        # config.js pipeline + TokenValidation/, PermissionCheck/,
│   │                       #   ParameterValidation/, PlatformCheck/, QueryResolver/, VersionCheck/
│   ├── SysFunctions/       # response, encryption (aes, jwt), OTP, pagination, logging, multer
│   └── SysScripts/         # instantiateProject, DB helpers, API scripts, agent review
└── Src/
    ├── Apis/
    │   ├── GeneratedApis/          # Login, FileHandling, External_SignUp
    │   ├── ProjectSpecificApis/    # Crud_, Dropdown_, Grouped_, Security_, Middleman_ (openAi.js)
    │   ├── Templates/              # Crud_Template, TestTemplates
    │   └── TestApis/
    ├── Config/Security/securityConfig.js
    └── HelperFunctions/            # Pre/Post-processing, payload functions, ApiObjectsGenerator
```

---

## Development best practices

1. **APIs:** start from `Crud_Template`, put custom APIs in `ProjectSpecificApis`, and keep one global object per file.
2. **SQL:** prefer `{{placeholders}}` (parameterised by the query resolver) over string interpolation.
3. **Connections:** if you run more than about 10 queries in one handler, use a single connection and `connection.release()` it in `finally`.
4. **Errors:** use `LogError` with a code, wrap work in try/catch, and clean up in `finally`.
5. **Logging:** use `logMessage([...], newline, colour)`. Toggle it with `LOG_MESSAGES`.

---

## Known limitations

- `CrudRatingLogs_object` builds its SQL by **interpolating** `user_id` and `site_id` instead of using `{{placeholders}}`. Switch to placeholders to prevent SQL injection.
- `/api/gen/code` has no auth and no rate limit beyond the global one, and every call costs OpenAI tokens. Turn on `verification.accessToken` before going public.
- The repo contains framework code that this project doesn't use: payment providers, plan management, `.bak` files.
- `package.json` still uses the original framework name (`edarete`).
