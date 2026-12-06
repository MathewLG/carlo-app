'use client';
import { SessionProvider } from 'next-auth/react';
import AccessGate from './AccessGate';
import './installPrompt'; // listens for the browser's install offer from the first page

const Provider = ({ children, session }) => (
  <SessionProvider session={session}>
    <AccessGate>{children}</AccessGate>
  </SessionProvider>
);

export default Provider;
