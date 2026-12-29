import { type ReactNode, useState } from 'react';
import LockOutlined from '@ant-design/icons/LockOutlined';
import MailOutlined from '@ant-design/icons/MailOutlined';
import { CombinedGraphQLErrors } from '@apollo/client';
import { Alert, Button, Form, Input } from 'antd';

interface Values {
  email: string;
  password: string;
}

interface Props {
  title: string;
  submitLabel: string;
  isNewAccount?: boolean;
  onSubmit: (email: string, password: string) => Promise<void>;
  footer: ReactNode;
}

const errorMessage = (error: unknown) =>
  CombinedGraphQLErrors.is(error)
    ? error.errors.map(({ message }) => message).join('. ')
    : 'Something went wrong. Please try again.';

export default function AuthForm({
  title,
  submitLabel,
  isNewAccount = false,
  onSubmit,
  footer,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // On success the session changes and the router leaves this page
  const submit = async ({ email, password }: Values) => {
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(email, password);
    } catch (cause) {
      setError(errorMessage(cause));
      setSubmitting(false);
    }
  };

  return (
    <section className="auth">
      <h1>{title}</h1>
      <Form<Values>
        layout="vertical"
        requiredMark={false}
        validateTrigger="onBlur"
        onFinish={(values) => void submit(values)}
      >
        {error && <Alert className="error" type="error" title={error} />}
        <Form.Item
          name="email"
          label="Email"
          normalize={(value: string) => value.trim()}
          rules={[
            { required: true, message: 'Enter your email' },
            { type: 'email', message: 'Invalid email address' },
          ]}
        >
          <Input prefix={<MailOutlined />} type="email" autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[
            { required: true, message: 'Enter your password' },
            ...(isNewAccount
              ? [{ min: 8, message: 'Use at least 8 characters' }]
              : []),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            autoComplete={isNewAccount ? 'new-password' : 'current-password'}
          />
        </Form.Item>
        {isNewAccount && (
          <Form.Item
            name="confirmPassword"
            label="Confirm password"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Enter your password again' },
              ({ getFieldValue }) => ({
                validator: (_rule, value) =>
                  !value || value === getFieldValue('password')
                    ? Promise.resolve()
                    : Promise.reject(new Error("The passwords don't match")),
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              autoComplete="new-password"
            />
          </Form.Item>
        )}
        <Button type="primary" htmlType="submit" block loading={submitting}>
          {submitLabel}
        </Button>
      </Form>
      <p>{footer}</p>
    </section>
  );
}
