# Kelp: guide for coding agents

React client with sign-up, login and sessions. TypeScript, Vite, Ant Design, Apollo Client, React Router. The API is [Tofu](https://github.com/blueandhack/tofu), a separate repo. Setup and deployment are in [README.md](README.md).

## Commands

- `npm run check`: lint, formatting, tests, types and build. Run it before you finish. It doesn't need the API.
- `npm run format`: fixes lint and formatting.
- `npx vitest run -t 'logs out'`: runs one test.
- `npm run dev`: serves http://localhost:2021 and needs Tofu running on port 2019.

## Where things are

| Path                          | Contents                                           |
| ----------------------------- | -------------------------------------------------- |
| `src/main.tsx`                | Entry point                                        |
| `src/App.tsx`                 | Theme, routes, loading and offline states          |
| `src/session.ts`              | Apollo Client, session state, login, token renewal |
| `src/api.ts`                  | Every GraphQL operation, with its types            |
| `src/pages/`                  | One component per route                            |
| `src/components/AuthForm.tsx` | Form shared by login and sign-up                   |
| `src/App.test.tsx`            | Tests, with `mockApi` answering operations by name |

## Common changes

- **New operation:** add a named, typed document to `src/api.ts`, matching the schema in Tofu's `src/graphql/schema.ts`. Use it with `useQuery` or `useMutation` from `@apollo/client/react`.
- **New page:** add it to `src/pages/` and to the routes in `src/App.tsx`, using `lazy`. For signed-in pages, only render the route when `session.status === 'signedIn'`.
- **New behaviour:** test it through the interface in `src/App.test.tsx`, finding elements by label, role or text.

## Rules

- Read the session with `useSession()`. Change it only through the functions in `src/session.ts`.
- Never put tokens in `localStorage`, IndexedDB or the URL. The access token stays in memory, and the refresh token is a cookie that scripts can't read.
- Expired access tokens are renewed and the request retried automatically. Don't handle that in components.
- Show users the messages from GraphQL errors, and a general message for anything else.
- Import Ant Design icons one by one, as in `AuthForm.tsx`, and check the build output when adding dependencies.
- Use `.ts` and `.tsx` in relative imports.
- Commit messages follow Conventional Commits, enforced by a hook. The default branch is `main`.
