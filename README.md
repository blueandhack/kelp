# Kelp

[![CI](https://github.com/blueandhack/kelp/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/blueandhack/kelp/actions/workflows/ci.yml)

![Kelp](public/kelp.png)

A React starter with sign-up, login and sessions, built with Vite, Ant Design and Apollo Client. It is the web client for [Tofu](https://github.com/blueandhack/tofu).

Coding agents: start with [AGENTS.md](AGENTS.md).

## Getting started

You need Node 24.15 or later. Start Tofu first, then:

```sh
npm install
npm run dev
```

Open http://localhost:2021. Requests to `/graphql` are proxied to Tofu on port 2019. Set `API_PROXY` to use another address.

| Command          | What it does                         |
| ---------------- | ------------------------------------ |
| `npm run dev`    | Starts the app with hot reload       |
| `npm run build`  | Type checks and builds into `build/` |
| `npm test`       | Runs the tests                       |
| `npm run check`  | Lint, tests and build, as in CI      |
| `npm run format` | Fixes lint and formatting problems   |

## Deploying

Serve `build/` as static files, with unknown paths falling back to `index.html`. The app calls `/graphql` on its own origin. If the API lives elsewhere, set `VITE_API_URL` when building, and add the app's origin to `CORS_ORIGINS` in Tofu.

## Where things are

- `src/session.ts`: signing in and out, and renewing expired access tokens
- `src/api.ts`: GraphQL operations and their types
- `src/pages`, `src/components`: the interface
