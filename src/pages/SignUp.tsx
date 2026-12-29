import { Link } from 'react-router';
import AuthForm from '../components/AuthForm.tsx';
import { signUp } from '../session.ts';

export default function SignUp() {
  return (
    <AuthForm
      title="Create your account"
      submitLabel="Sign up"
      isNewAccount
      onSubmit={signUp}
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    />
  );
}
