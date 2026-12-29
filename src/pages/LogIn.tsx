import { Link } from 'react-router';
import AuthForm from '../components/AuthForm.tsx';
import { logIn } from '../session.ts';

export default function LogIn() {
  return (
    <AuthForm
      title="Log in"
      submitLabel="Log in"
      onSubmit={logIn}
      footer={
        <>
          New here? <Link to="/signup">Create an account</Link>
        </>
      }
    />
  );
}
