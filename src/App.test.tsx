import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, test, vi } from 'vitest';
import App from './App.tsx';
import { client, restoreSession } from './session.ts';

const user = { __typename: 'User', _id: '1', email: 'ann@example.com' };
const payload = (token: string) => ({ token, user });
const fail = (code: string, message: string) => ({
  data: null,
  errors: [{ message, extensions: { code } }],
});

interface Call {
  operation: string;
  variables: Record<string, unknown>;
  authorization: string | null;
}

/** Answers each GraphQL operation by name and records what was sent. */
const mockApi = (handlers: Record<string, (call: Call) => unknown>) => {
  const calls: Call[] = [];
  vi.spyOn(globalThis, 'fetch').mockImplementation((_url, init) => {
    const body = JSON.parse(init?.body as string) as {
      operationName: string;
      variables: Record<string, unknown>;
    };
    const call = {
      operation: body.operationName,
      variables: body.variables,
      authorization: new Headers(init?.headers).get('authorization'),
    };
    calls.push(call);
    const handler = handlers[call.operation];
    if (!handler) return Promise.reject(new TypeError('Failed to fetch'));
    return Promise.resolve(Response.json(handler(call)));
  });
  return calls;
};

const signedOut = () => ({ data: { tokenRefresh: null } });
const currentUser = () => ({
  data: { userCurrent: { ...user, createdAt: 1598918400000 } },
});

const open = async (path: string) => {
  // Same order as main.tsx
  const restored = restoreSession();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
  await restored;
};

beforeEach(() => client.clearStore());

test('logs in and shows the account', async () => {
  const calls = mockApi({
    Refresh: signedOut,
    LogIn: () => ({ data: { tokenCreate: payload('t1') } }),
    CurrentUser: currentUser,
  });
  await open('/login');
  await userEvent.type(await screen.findByLabelText('Email'), user.email);
  await userEvent.type(screen.getByLabelText('Password'), 'password123');
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

  expect(await screen.findByText(`Hello, ${user.email}`)).toBeVisible();
  expect(await screen.findByText(/Member since/)).toBeVisible();
  expect(calls.at(-1)).toMatchObject({
    operation: 'CurrentUser',
    authorization: 'Bearer t1',
  });
});

test('shows why a login failed and lets the user retry', async () => {
  mockApi({
    Refresh: signedOut,
    LogIn: () => fail('INVALID_CREDENTIALS', 'Email or password incorrect'),
  });
  await open('/login');
  await userEvent.type(await screen.findByLabelText('Email'), user.email);
  await userEvent.type(screen.getByLabelText('Password'), 'nope');
  const button = screen.getByRole('button', { name: 'Log in' });
  await userEvent.click(button);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Email or password incorrect'
  );
  expect(button).toBeEnabled();
});

test('checks sign-up input before sending it', async () => {
  const calls = mockApi({ Refresh: signedOut });
  await open('/signup');
  await userEvent.type(await screen.findByLabelText('Email'), 'nope');
  await userEvent.type(screen.getByLabelText('Password'), 'short');
  await userEvent.type(screen.getByLabelText('Confirm password'), 'other');
  await userEvent.click(screen.getByRole('button', { name: 'Sign up' }));
  expect(await screen.findByText('Invalid email address')).toBeInTheDocument();
  expect(
    await screen.findByText('Use at least 8 characters')
  ).toBeInTheDocument();
  expect(
    await screen.findByText("The passwords don't match")
  ).toBeInTheDocument();
  expect(calls.map((call) => call.operation)).toEqual(['Refresh']);
});

test('signs up and logs in', async () => {
  const calls = mockApi({
    Refresh: signedOut,
    SignUp: () => ({ data: { userCreateOne: user } }),
    LogIn: () => ({ data: { tokenCreate: payload('t1') } }),
    CurrentUser: currentUser,
  });
  await open('/signup');
  await userEvent.type(await screen.findByLabelText('Email'), user.email);
  await userEvent.type(screen.getByLabelText('Password'), 'password123');
  await userEvent.type(
    screen.getByLabelText('Confirm password'),
    'password123'
  );
  await userEvent.click(screen.getByRole('button', { name: 'Sign up' }));
  expect(await screen.findByText(`Hello, ${user.email}`)).toBeVisible();
  expect(calls[1]).toMatchObject({
    operation: 'SignUp',
    variables: { email: user.email, password: 'password123' },
  });
});

test('restores the session, then renews an expired access token', async () => {
  let refreshes = 0;
  const calls = mockApi({
    Refresh: () => ({ data: { tokenRefresh: payload(`t${++refreshes}`) } }),
    CurrentUser: ({ authorization }) =>
      authorization === 'Bearer t2'
        ? currentUser()
        : fail('UNAUTHENTICATED', 'Please log in'),
  });
  await open('/');
  expect(await screen.findByText(/Member since/)).toBeVisible();
  expect(calls.map((call) => call.operation)).toEqual([
    'Refresh',
    'CurrentUser',
    'Refresh',
    'CurrentUser',
  ]);
});

test('returns to the welcome page when the session has ended', async () => {
  let refreshes = 0;
  mockApi({
    Refresh: () =>
      refreshes++ ? signedOut() : { data: { tokenRefresh: payload('t1') } },
    CurrentUser: () => fail('UNAUTHENTICATED', 'Please log in'),
  });
  await open('/');
  expect(await screen.findByText('Welcome to Kelp')).toBeVisible();
});

test('logs out', async () => {
  const calls = mockApi({
    Refresh: () => ({ data: { tokenRefresh: payload('t1') } }),
    CurrentUser: currentUser,
    LogOut: () => ({ data: { tokenRevoke: true } }),
  });
  await open('/');
  await userEvent.click(await screen.findByRole('button', { name: 'Log out' }));
  expect(await screen.findByText('Welcome to Kelp')).toBeVisible();
  expect(calls.at(-1)?.operation).toBe('LogOut');
});

test('offers a retry when the API is down', async () => {
  mockApi({});
  await open('/');
  const retry = await screen.findByRole('button', { name: 'Try again' });
  mockApi({ Refresh: signedOut });
  await userEvent.click(retry);
  await waitFor(() =>
    expect(screen.getByText('Welcome to Kelp')).toBeVisible()
  );
});
