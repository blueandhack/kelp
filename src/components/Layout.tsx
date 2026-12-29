import type { ReactNode } from 'react';
import { Link } from 'react-router';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="header">
        <Link to="/" className="brand">
          <img src="/kelp.png" alt="" width={32} height={32} />
          Kelp
        </Link>
      </header>
      <main className="main">{children}</main>
    </>
  );
}
