'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import styles from './UserMenu.module.css';

export function UserMenu() {
  const [leaving, setLeaving] = useState(false);

  async function logOut() {
    setLeaving(true);
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.assign('/');
  }

  return (
    <div className={styles.menu}>
      <Button variant="danger" disabled={leaving} onClick={logOut}>Log out</Button>
    </div>
  );
}
