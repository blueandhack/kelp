import { useSyncExternalStore } from 'react';
import {
  ApolloClient,
  ApolloLink,
  CombinedGraphQLErrors,
  HttpLink,
  InMemoryCache,
} from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';
import { ErrorLink } from '@apollo/client/link/error';
import { from, switchMap, throwError } from 'rxjs';
import { LOG_IN, LOG_OUT, REFRESH, SIGN_UP, type User } from './api.ts';

export type Session =
  | { status: 'loading' | 'signedOut' | 'unreachable' }
  | { status: 'signedIn'; user: User };

// The access token lives only in memory, and the refresh token in an httpOnly
// cookie, so neither can be read out of browser storage by injected scripts.
let accessToken: string | null = null;
let session: Session = { status: 'loading' };
const listeners = new Set<() => void>();

const setSession = (next: Session, token: string | null = null) => {
  accessToken = token;
  session = next;
  listeners.forEach((listener) => listener());
};

export const useSession = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => session
  );

const hasErrorCode = (error: unknown, code: string) =>
  CombinedGraphQLErrors.is(error) &&
  error.errors.some(({ extensions }) => extensions?.code === code);

const authorize = new SetContextLink(({ headers }) => ({
  headers: {
    ...(headers as Record<string, string> | undefined),
    ...(accessToken && { authorization: `Bearer ${accessToken}` }),
  },
}));

/** When the access token has expired, gets a new one and retries once. */
const renewExpiredToken = new ErrorLink(({ error, operation, forward }) => {
  if (!hasErrorCode(error, 'UNAUTHENTICATED')) return;
  return from(refresh()).pipe(
    switchMap((signedIn) =>
      signedIn ? forward(operation) : throwError(() => error)
    )
  );
});

export const client: ApolloClient = new ApolloClient({
  cache: new InMemoryCache(),
  link: ApolloLink.from([
    renewExpiredToken,
    authorize,
    new HttpLink({
      uri: import.meta.env.VITE_API_URL ?? '/graphql',
      credentials: 'include',
      // Looked up per request rather than captured at import time
      fetch: (input: RequestInfo | URL, init?: RequestInit) =>
        fetch(input, init),
    }),
  ]),
});

let refreshing: Promise<boolean> | null = null;

/** Resolves to whether the user is signed in. Parallel calls share a request. */
const refresh = (): Promise<boolean> => {
  refreshing ??= client
    .mutate({ mutation: REFRESH, fetchPolicy: 'no-cache' })
    .then(({ data }) => {
      const payload = data?.tokenRefresh;
      if (payload) {
        setSession({ status: 'signedIn', user: payload.user }, payload.token);
      } else {
        setSession({ status: 'signedOut' });
      }
      return Boolean(payload);
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

/** Picks up an existing session when the app starts. */
export const restoreSession = async () => {
  setSession({ status: 'loading' });
  try {
    await refresh();
  } catch {
    setSession({ status: 'unreachable' });
  }
};

export const logIn = async (email: string, password: string) => {
  const { data } = await client.mutate({
    mutation: LOG_IN,
    variables: { email, password },
    fetchPolicy: 'no-cache',
  });
  if (!data) throw new Error('Empty response');
  const { token, user } = data.tokenCreate;
  setSession({ status: 'signedIn', user }, token);
};

export const signUp = async (email: string, password: string) => {
  await client.mutate({
    mutation: SIGN_UP,
    variables: { email, password },
    fetchPolicy: 'no-cache',
  });
  await logIn(email, password);
};

export const logOut = async () => {
  await client.mutate({ mutation: LOG_OUT, fetchPolicy: 'no-cache' });
  setSession({ status: 'signedOut' });
  await client.clearStore();
};
