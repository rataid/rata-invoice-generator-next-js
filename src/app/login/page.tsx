'use client';

import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import styles from './login.module.css';

const safeNext = (value: string | null) => (value && value.startsWith('/') && !value.startsWith('//') ? value : '/');

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        window.location.assign(safeNext(new URLSearchParams(window.location.search).get('next')));
        return;
      }
      const json = await res.json().catch(() => ({}));
      setError(json.error || 'Could not sign in.');
    } catch {
      setError('Could not reach the server.');
    }
    setBusy(false);
  };

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={submit}>
        <h1 className={styles.title}>Invoice Generator</h1>
        {error && <Alert variant="error">{error}</Alert>}
        <Field label="Username" value={username} autoComplete="username" autoFocus onChange={(e) => setUsername(e.target.value)} />
        <Field label="Password" type="password" value={password} autoComplete="current-password" onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" variant="primary" disabled={busy || !username || !password} className={styles.submit}>
          {busy ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </main>
  );
}
