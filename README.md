# Plunt

[![Build](https://img.shields.io/badge/build-passing-brightgreen?style=flat-square)](#development--testing)
[![Version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)](https://github.com/sif8d/Plunt)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](https://opensource.org/license/mit)

Plunt is a self-hosted social networking and direct messaging web application for communities that want to own their data, identity, and media storage. It combines a React Router single-page client with an Express and MongoDB API, realtime Socket.IO messaging, Resend-backed email delivery, and pluggable local or S3-compatible image storage. Plunt is designed for developers and small teams who want a complete social platform they can run on their own infrastructure and extend without vendor lock-in.

<details>
<summary>Table of Contents</summary>

- [Key Features](#key-features)
- [Architecture / How It Works](#architecture--how-it-works)
- [Prerequisites & Installation](#prerequisites--installation)
- [Quick Start](#quick-start)
- [Usage & Examples](#usage--examples)
- [Configuration Reference](#configuration-reference)
- [Troubleshooting & FAQ](#troubleshooting--faq)
- [Development & Testing](#development--testing)
- [Contributing, Roadmap & License](#contributing-roadmap--license)

</details>

## Key Features

- **Complete account lifecycle**: Email verification, JWT access and refresh tokens, password reset, email change, active session management, timed account deactivation with automatic reactivation, and a cancellable 48-hour deletion window.
- **Social feed and publishing**: Create text or image posts with title and content validation, public/followers/private visibility, tags, reactions, saves, comments, one-level replies, per-user view counting, RTL text direction, and clickable mention badges.
- **Profiles and relationships**: Public and private profiles, follow requests with confirm/decline notifications, remove-follower controls, follower/following lists, profile post sorting by likes, views, dislikes, newest, and oldest, and privacy controls for age, gender, account details, and activity.
- **Realtime direct messaging**: One-to-one chats with Socket.IO presence, typing indicators, read receipts, message replies, edits, deletion, image attachments, block/unblock controls, chat search button, and older-message pagination.
- **Notifications**: Notification center with tabs for all, follows, mentions, your content, and login activity, plus per-category notification settings and a disabled-notifications state across all tabs.
- **Media pipeline**: Server-proxied uploads for local disk or S3-compatible storage, a 2 MB per-image limit, five images per upload, JPEG/PNG/WebP/GIF/AVIF validation, Sharp avatar normalization to WebP, ownership checks, and per-account storage quotas.
- **Privacy and security controls**: Private accounts lock dependent privacy switches active, muted and blocked user management, session removal, Zod request validation, CORS configuration, and range-checked upload and pagination limits.
- **Self-hostable configuration**: Environment templates for server and client, Resend/console/auto email delivery modes, configurable API and Socket.IO URLs, and local or S3 media storage with no centralized deployment dependency.

## Architecture / How It Works

Plunt is a two-package monorepo with no root build step. The `client` package is a React Router 8 SPA that uses Redux Toolkit and RTK Query for server state, Base UI/shadcn components for the interface, and Socket.IO for realtime updates. The `server` package is an Express 5 API written in TypeScript, using Mongoose 9 models, Zod validators, and Socket.IO on the same HTTP server. During development, Vite proxies `/api` and `/socket.io` to `http://localhost:5000`.

```text
Plunt/
├── client/                         React Router SPA, RTK Query, Base UI, Socket.IO client
│   ├── app/
│   │   ├── api/                    RTK Query endpoints and base query with token refresh
│   │   ├── components/             Shared UI, theme sync, auth bootstrap, sentinels
│   │   ├── features/               Redux slices for auth, posts, chat, dialogs, selection
│   │   ├── hooks/                  Infinite scroll, viewport, settings, media helpers
│   │   ├── lib/                    API errors, formatting, image validation, storage helpers
│   │   ├── routes/                 Auth, account, legal, and authenticated main routes
│   │   ├── store/                  Redux store and typed hooks
│   │   └── types/                  API DTOs, entities, feature and UI types
│   ├── .env.example                Optional client configuration template
│   ├── package.json                dev, build, start, typecheck, format scripts
│   └── vite.config.ts              Vite proxy for /api and /socket.io to port 5000
└── server/                         Express API, Mongoose models, Socket.IO server
    ├── src/
    │   ├── app/
    │   │   ├── middlewares/        Auth, optional auth, validation, error handlers
    │   │   ├── modules/            user, post, comment, tag, chat, notification, media
    │   │   ├── realtime/           Socket.IO server and event emitters
    │   │   ├── utils/              CORS resolution and token helpers
    │   │   └── app.ts              Express app mounting all routers
    │   ├── config/                 Environment loading and MongoDB connection
    │   ├── utils/                  Resend mailer and rate limiter
    │   ├── server.ts               HTTP server, Socket.IO, scheduler startup
    │   └── .env.example            Complete server configuration template
    ├── uploads/                    Default local media directory (git ignored)
    ├── package.json                Runtime and TypeScript dependencies
    └── tsconfig.json               NodeNext TypeScript configuration
```

### Request and data flow

1. The browser loads the React Router SPA and `AuthBootstrap` restores the signed-in session from local storage, calling `GET /api/v1/data/me` to validate it.
2. RTK Query sends API requests to `/api/v1` with a bearer access token. A `401` response attempts one refresh through `POST /api/v1/auth/refresh`; failed refreshes clear credentials.
3. Express routes validate input with Zod, enforce authentication and ownership, then delegate to module services that read and write MongoDB through Mongoose models.
4. Verification, password-reset, and email-change codes are delivered through Resend. In development, `EMAIL_DELIVERY=console` or the `auto` fallback logs the code to the server console.
5. Uploaded images pass through Multer memory storage, Sharp validation and optional avatar normalization, then are written to local disk or an S3-compatible bucket. URLs are stored as absolute media URLs and checked for ownership and quota.
6. Realtime events travel over Socket.IO after JWT authentication. Presence, typing, read receipts, notifications, chat updates, and message events invalidate RTK Query tags or update component state immediately.
7. Paginated lists use invisible IntersectionObserver sentinels at the bottom of each list, loading the next page only when the prior fetch has completed and another page exists.

### Main application routes

The client exposes public routes for `/login`, `/join`, `/email-verification`, `/forgot-password`, `/reset-password`, `/restricted-account`, `/cancel-account-deletion`, `/account-deactivated`, `/about`, `/terms`, and `/privacy`. Authenticated routes include `/` home feed, `/profile`, `/notifications`, `/explore`, `/chat`, `/activity`, `/p` post detail, `/tags`, `/settings`, `/muted`, and `/blocked`.

## Prerequisites & Installation

### System requirements

- **Node.js 24 or newer** with built-in TypeScript execution support; this repository is tested with Node.js 26.13.1 and npm 12.2.3.
- **npm** (the included `package-lock.json` files are intended for `npm ci`).
- **MongoDB** reachable through the `DB_URI` connection string.
- Optional **Resend account and API key** for real email delivery.
- Optional **S3-compatible object storage** such as AWS S3, MinIO, or R2 when using `STORAGE_DRIVER=s3`.
- Outbound HTTPS access if you use Resend, an external MongoDB host, or remote object storage.

### Clone and install

There is no root `package.json`; install each package separately.

```bash
git clone https://github.com/sif8d/Plunt.git
cd Plunt

cd server
npm ci
cp src/.env.example src/.env

cd ../client
npm ci
cp .env.example .env
```

Edit `server/src/.env` with your own MongoDB URL, a long random `JWT_SECRET`, and your Resend settings. Replace the placeholder `RESEND_API_KEY` and `MAIL_FROM` values; the server reads the env file from `server/src/.env`. `client/.env` is optional because the defaults use `/api/v1` and same-origin sockets through the Vite proxy.

Generate a strong JWT secret with:

```bash
openssl rand -base64 48
```

### Verification

Run both typechecks and the production client build before starting development:

```bash
cd client
npm run typecheck
npm run build

cd ../server
npx tsc --noEmit
```

Expected result: the client type generator and TypeScript compiler exit with status 0, the client prints `built in` for the client and server Vite builds, and the server TypeScript check exits with status 0.

## Quick Start

### 1. Start MongoDB and the API server

Ensure MongoDB is running locally on `127.0.0.1:27017` or update `DB_URI` in `server/src/.env`. Then start the API from the server directory:

```bash
cd server
node src/server.ts
```

Expected startup output includes:

```text
MongoDB Connected: 127.0.0.1
[deletion-scheduler] Started (every 60 min).
Server is running on http://localhost:5000
```

Verify the API responds:

```bash
curl "http://localhost:5000/api/v1/auth/username-availability?username=plunt_dev"
{"message":"success","data":{"username":"plunt_dev","available":true}}
```

### 2. Start the client

In a second terminal:

```bash
cd client
npm run dev
```

Vite prints a local address, typically `http://localhost:5173/`. Open it in a browser.

### 3. Create the first account

1. Open `http://localhost:5173/join` and register with a name, username, email, password, gender, country, and date of birth.
2. With `EMAIL_DELIVERY=auto` or `EMAIL_DELIVERY=console`, read the six-digit verification code from the server terminal:
   ```text
   [mailer:dev] Verification email was not delivered.
   [mailer:dev] To: you@example.com
   [mailer:dev] Subject: Verify your Plunt email
   [mailer:dev] Code: 123456
   ```
3. Enter the code on `/email-verification`, then sign in on `/login`.
4. Open the sidebar **Create** action, add a title and either a description or media, and publish the first post.

The home feed now shows the post, and you can use Explore, profile, chat, activity, notifications, and settings from the sidebar.

## Usage & Examples

### Example 1: Account, privacy, and deactivation flow

1. Open **Settings → Profile** to update your name, username, avatar, or bio.
2. Open **Settings → Privacy & visibility** and enable **Private account**. All other privacy switches become checked and disabled while the account is private; turning the account back to public makes them editable again.
3. Toggle **Hide age** or **Hide gender** to control what appears under your profile name and avatar border. A hidden age is omitted; visible ages render from the stored date of birth.
4. Open **Settings → Notifications** and disable **Enable notifications**. Every tab on `/notifications` then shows the disabled notifications state with an Enable link.
5. Open **Settings → Security** and choose **Deactivate account**. Select a duration such as 2 days, 1 week, 1 month, or 6 months and confirm. The app redirects to `/account-deactivated`, which shows the activation date calculated from `deactivatedAt + duration`.
6. Signing in during the deactivation period returns to the deactivated page. After the period ends, the next login reactivates the account. Deleting an account instead starts a 48-hour deletion window that can be canceled from `/cancel-account-deletion`.

### Example 2: Publishing, mentions, comments, and discovery

1. From the sidebar, click **Create**, enter a required title, and provide a description, up to five images, or both.
2. Mention another user with `@username` in a post, comment, or chat message. Rendered mentions appear inside badge components linked to that profile.
3. Open the post comments drawer and post a comment, reply to a top-level comment, or like/dislike reactions. Comments and replies load incrementally when their sentinel reaches the viewport.
4. Visit `/explore?tab=posts`, choose a tab, enter a search term, and click the search button. Results load in pages; likes, tags, users, and posts are searchable.
5. Open a profile and use the **Posts** sort dropdown to order that user's posts by **Likes**, **Most viewed**, **Dislikes**, **Newest**, or **Oldest**. The selected order is applied by the server across paginated results.

### Example 3: Followers, chat, and realtime messaging

1. On another user's profile, click **Follow**. Private accounts receive a follow request; the recipient can confirm or decline it from notifications.
2. Open your own profile's **Followers** dialog and use the **Remove** button on a row to remove a follower from your list.
3. From a public profile, click **Message** to open or create a direct chat. The chat header menu can block or unblock the other user; blocked users cannot interact until unblocked.
4. Open `/chat` without a query parameter to see the empty messages area. Click a chat in the sidebar or open `/chat?chatId=<id>` to render the conversation. The sidebar has a separate **Search chats** button beside the input; typing does not filter until the button or Enter is used.
5. Send messages, edit or delete your own messages, reply to a message, attach up to five images, and open the older-message sentinel at the top of a long conversation. Online presence, typing state, and read receipts respect the message settings of each account.

### Example 4: Switching between local storage and S3-compatible storage

Local storage is the default and requires no cloud credentials:

```dotenv
STORAGE_DRIVER=local
MEDIA_PUBLIC_URL=http://localhost:5000/uploads
```

To use an S3-compatible provider, set the driver to `s3` and provide a public media base URL plus bucket credentials:

```dotenv
STORAGE_DRIVER=s3
MEDIA_PUBLIC_URL=https://media.example.com
S3_ENDPOINT=https://s3.example.com
S3_REGION=auto
S3_BUCKET=plunt-media
S3_ACCESS_KEY_ID=your_access_key_id
S3_SECRET_ACCESS_KEY=your_secret_access_key
S3_FORCE_PATH_STYLE=false
```

Restart the server after changing environment values. Uploaded files are limited to 2 MB each, at most five files per upload, and JPEG, PNG, WebP, GIF, or AVIF content. Avatars are normalized to WebP and count against the account's storage quota.

### Example 5: Inspecting active sessions and API health

1. Sign in from two browsers. Open **Settings → Security → Active sessions → Manage**.
2. Select **Log out** on a non-current session. The row disappears after the request completes; the session list is refreshed from the server.
3. Use the sidebar **Log out** action to clear credentials on the current browser. The API session and access token are revoked.

Example API request using an access token returned by login:

```bash
curl -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  "http://localhost:5000/api/v1/data/me"
```

## Configuration Reference

The server loads `server/src/.env` through `dotenv` in `server/src/config/env.ts`. The client reads variables prefixed with `VITE_` from `client/.env` or the process environment at Vite build time. Real `.env` files are ignored; commit only `.env.example` templates.

| Variable / Option | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `NODE_ENV` | string | `development` | No | Runtime mode. `production` disables development email fallbacks and rejects `EMAIL_DELIVERY=console`. |
| `PORT` | number | `5000` | Yes | HTTP and Socket.IO server port. Also used by the default local media URL and client dev proxy. |
| `DB_URI` | string | `mongodb://127.0.0.1:27017/plunt` | Yes | MongoDB connection string passed to Mongoose. |
| `JWT_SECRET` | string | none | Yes | Secret used to sign access tokens. Use a long random value; changing it invalidates existing tokens. |
| `RESEND_API_KEY` | string | none | Yes | Resend API key. The server startup check requires this variable even when email delivery uses the console fallback. |
| `MAIL_FROM` | string | `onboarding@resend.dev` | Yes | Sender address for verification and reset emails. Resend's `onboarding@resend.dev` sender only delivers to account or test addresses. |
| `MAIL_REPLY_TO` | string | empty | No | Optional reply-to address attached to outgoing Resend messages. |
| `EMAIL_DELIVERY` | enum `auto`, `console`, `resend` | `auto` | No | `auto` tries Resend and falls back to console output in development; `console` logs codes locally in non-production; `resend` always sends through Resend. |
| `CLIENT_ORIGIN` | string | empty (allows all origins) | No | Comma-separated browser origins allowed by CORS and Socket.IO, for example `http://localhost:5173`. |
| `STORAGE_DRIVER` | enum `local`, `s3` | `local` | No | Selects filesystem storage or an S3-compatible bucket for uploaded media and avatars. |
| `UPLOAD_DIR` | path | `server/uploads` | No | Local storage directory when `STORAGE_DRIVER=local`. Relative paths resolve from the process working directory. |
| `MEDIA_PUBLIC_URL` | URL | `http://localhost:${PORT}/uploads` | No | Public base URL used to construct media links. Required when `STORAGE_DRIVER=s3`. |
| `S3_ENDPOINT` | URL | empty | No | Custom endpoint for S3-compatible providers such as MinIO or R2; omit for AWS S3. |
| `S3_REGION` | string | `auto` | No | Region for the S3 client. |
| `S3_BUCKET` | string | empty | Required for S3 | Bucket containing uploaded media objects. |
| `S3_ACCESS_KEY_ID` | string | empty | Required for S3 | Access key ID for the object storage provider. |
| `S3_SECRET_ACCESS_KEY` | string | empty | Required for S3 | Secret access key for the object storage provider. |
| `S3_FORCE_PATH_STYLE` | boolean | `false` | No | Set to `true` for providers that require path-style bucket URLs, such as many MinIO setups. |
| `VITE_API_BASE_URL` | string | `/api/v1` | No | Base URL prepended to client API requests. The default works with the Vite dev proxy and same-origin deployments. |
| `VITE_SOCKET_URL` | string | empty (current origin) | No | Socket.IO server URL. Leave empty to use the current origin or the Vite development proxy. |

The development proxy in `client/vite.config.ts` forwards `/api` and `/socket.io` to `http://localhost:5000`. If you change the server port, update `PORT` and the Vite proxy target together, or set explicit `VITE_API_BASE_URL` and `VITE_SOCKET_URL` values.

## Troubleshooting & FAQ

### Error: `Missing required environment variable: RESEND_API_KEY` or `MAIL_FROM`

**Cause**: The server configuration loader requires both Resend variables even during local development when `EMAIL_DELIVERY=auto` or `console` is used.

**Fix**: Copy the template and set the values before starting the server:

```bash
cd server
cp src/.env.example src/.env
```

Set `RESEND_API_KEY` to your Resend key (or a development placeholder when testing only the console fallback) and keep a valid `MAIL_FROM`.

### Email verification codes are not delivered

**Cause**: `EMAIL_DELIVERY=resend` fails when the API key is invalid or when `MAIL_FROM=onboarding@resend.dev` tries to send to an address outside the Resend account or test addresses. In production, the `auto` fallback is disabled.

**Fix**: For local development use `EMAIL_DELIVERY=auto` or `EMAIL_DELIVERY=console` and read the six-digit code from the server log. For real delivery, verify a sending domain in Resend, set `MAIL_FROM` to that domain, set a valid `RESEND_API_KEY`, and use `EMAIL_DELIVERY=resend` in production.

### Error: `Missing required object storage environment variable(s): S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, MEDIA_PUBLIC_URL`

**Cause**: `STORAGE_DRIVER=s3` requires all four object-storage values at server startup.

**Fix**: Provide the bucket name, access key ID, secret access key, and a public `MEDIA_PUBLIC_URL`, then restart the server. To use local disk storage instead, set `STORAGE_DRIVER=local` and ensure `server/uploads` is writable.

### MongoDB connection fails or the server stalls on startup

**Cause**: MongoDB is not running or `DB_URI` points to the wrong host, port, database, or credentials.

**Fix**: Start MongoDB and verify connectivity with the same URI. For local development the default is `mongodb://127.0.0.1:27017/plunt`. Restart `node src/server.ts` after correcting `server/src/.env`.

### Image upload returns a 400 or 413 error

**Cause**: Uploads are restricted to JPEG, PNG, WebP, GIF, and AVIF files; each file must be 2 MB or smaller; at most five files can be uploaded at once; and the account must have enough storage quota remaining. Non-image files and empty files are rejected.

**Fix**: Convert or resize the image, reduce the number of selected files to five or fewer, or free quota by deleting previously uploaded media. Avatar uploads use the dedicated avatar endpoint and are normalized to WebP server-side.

### CORS errors or Socket.IO fails to connect

**Cause**: The browser origin does not match `CLIENT_ORIGIN`, or the client is pointing at the wrong API or socket host.

**Fix**: In development, run the client through Vite so `/api` and `/socket.io` use the proxy to port 5000. Set `CLIENT_ORIGIN=http://localhost:5173` in `server/src/.env` when connecting directly. In production, set `CLIENT_ORIGIN` to the deployed client origin and set `VITE_API_BASE_URL` and `VITE_SOCKET_URL` to the public API and Socket.IO URLs before building the client.

## Development & Testing

### Available commands

There is no root package script. Run client and server commands from their package directories.

**Client (`client/package.json`)**

```bash
cd client
npm run dev          # Start the Vite development server
npm run build        # Build client and SSR assets with React Router
npm run start        # Serve the production build from ./build/server/index.js
npm run typecheck    # Generate React Router types and run tsc
npm run format       # Format TypeScript and TSX files with Prettier
```

**Server (`server/package.json`)**

```bash
cd server
node src/server.ts   # Start the API, Socket.IO server, and deletion scheduler
npx tsc --noEmit     # Run the server TypeScript check
```

There is currently no automated test suite or linter script in this repository. The `server/package.json` `test` script is a default placeholder and is not used for verification. Use the client `typecheck`, client `build`, and server `npx tsc --noEmit` checks as the current verification workflow.

### Local development workflow

1. Start MongoDB and the API on port 5000.
2. Start the client with `npm run dev` on port 5173.
3. Use `EMAIL_DELIVERY=console` or rely on the `auto` fallback to retrieve verification and password-reset codes from the server terminal.
4. Make changes in `client/app` or `server/src/app`, then run both typechecks and `npm run build` before opening a pull request.
5. The server starts an hourly deletion scheduler that purges accounts whose 48-hour deletion window has passed. It logs `[deletion-scheduler] Started (every 60 min).`

### API and module layout

Server modules follow a consistent `model`, `type`, `validation`, `service`, `controller`, and `routes` structure:

```text
server/src/app/modules/
├── user/           Auth, profiles, follows, settings, sessions, deletion, deactivation
├── post/           Feed, search, CRUD, reactions, views, reports
├── comment/        Comments, replies, reactions, reports, mention notifications
├── tag/            Tags, tag posts, tag search, reports
├── chat/           Direct chats, messages, attachments, read state, reports
├── notification/   Notification storage, filtering, serialization, realtime delivery
└── media/          Upload quotas, image validation, avatars, local and S3 storage
```

All API routes are mounted under `/api/v1`, with public auth routes under `/api/v1/auth` and authenticated data routes under `/api/v1/data`.

## Contributing, Roadmap & License

### Contributing

1. Fork the repository and create a focused branch from the default branch.
2. Run `npm ci` in both `server` and `client`, then copy the `.env.example` templates if needed.
3. Keep server modules aligned with the existing `model`, `type`, `validation`, `service`, `controller`, and `routes` pattern, and keep client API calls in `client/app/api`.
4. Keep secrets out of commits; only `.env.example` templates belong in version control.
5. Before opening a pull request, run `npm run typecheck` and `npm run build` in `client`, and `npx tsc --noEmit` in `server`; describe manual verification steps in the pull request because automated tests are not yet configured.

### Roadmap

- Add automated API, socket, and browser test suites plus lint and format-check scripts.
- Add moderation and admin tooling for reports, account review, and content actions.
- Add deployment guides and Docker Compose examples for the client, server, MongoDB, and S3-compatible storage.
- Extend notification and chat history pagination and improve read-state UX for long conversations.
- Add optional group chat support and push notification delivery.

### License

Plunt is released under the **MIT License**. You may use, copy, modify, merge, publish, distribute, sublicense, and sell copies of the software, provided the copyright notice and permission notice are included in all copies or substantial portions of the software. The software is provided without warranty of any kind. See the [MIT License](https://opensource.org/license/mit) for the full terms.
