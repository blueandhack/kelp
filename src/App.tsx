import { Suspense, lazy } from 'react';
import { ApolloProvider } from '@apollo/client/react';
import { Alert, Button, ConfigProvider } from 'antd';
import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.tsx';
import Home from './pages/Home.tsx';
import { client, restoreSession, useSession } from './session.ts';

const LogIn = lazy(() => import('./pages/LogIn.tsx'));
const SignUp = lazy(() => import('./pages/SignUp.tsx'));

const theme = {
  token: { colorPrimary: '#5edfff', colorLink: '#00708a' },
  // White text on the brand colour is too faint to read
  components: { Button: { primaryColor: '#00303b' } },
};

const loading = <p role="status">Loading…</p>;

function Pages() {
  const session = useSession();
  if (session.status === 'loading') return loading;
  if (session.status === 'unreachable') {
    return (
      <Alert
        type="warning"
        title="Can't reach the server"
        action={
          <Button onClick={() => void restoreSession()}>Try again</Button>
        }
      />
    );
  }
  return (
    <Suspense fallback={loading}>
      <Routes>
        <Route path="/" element={<Home />} />
        {session.status === 'signedOut' && (
          <>
            <Route path="/login" element={<LogIn />} />
            <Route path="/signup" element={<SignUp />} />
          </>
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <ConfigProvider theme={theme}>
      <ApolloProvider client={client}>
        <Layout>
          <Pages />
        </Layout>
      </ApolloProvider>
    </ConfigProvider>
  );
}
