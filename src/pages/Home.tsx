import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Alert, Button } from 'antd';
import { useNavigate } from 'react-router';
import { CURRENT_USER } from '../api.ts';
import { logOut, useSession } from '../session.ts';

function Welcome() {
  const navigate = useNavigate();
  return (
    <section>
      <h1>Welcome to Kelp</h1>
      <p>Log in or create an account to get started.</p>
      <div className="actions">
        <Button type="primary" onClick={() => void navigate('/signup')}>
          Sign up
        </Button>
        <Button onClick={() => void navigate('/login')}>Log in</Button>
      </div>
    </section>
  );
}

function Account({ email }: { email: string }) {
  const { data } = useQuery(CURRENT_USER);
  const [failed, setFailed] = useState(false);
  const createdAt = data?.userCurrent.createdAt;

  return (
    <section>
      <h1>Hello, {email}</h1>
      {createdAt && (
        <p>
          Member since{' '}
          {new Date(createdAt).toLocaleDateString(undefined, {
            dateStyle: 'long',
          })}
        </p>
      )}
      {failed && (
        <Alert
          className="error"
          type="error"
          title="Couldn't log out. Please try again."
        />
      )}
      <Button onClick={() => void logOut().catch(() => setFailed(true))}>
        Log out
      </Button>
    </section>
  );
}

export default function Home() {
  const session = useSession();
  return session.status === 'signedIn' ? (
    <Account email={session.user.email} />
  ) : (
    <Welcome />
  );
}
