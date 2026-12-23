import { Button } from '@/components/ui/Button';

export function LogoutButton() {
  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    window.location.assign('/login');
  };
  return <Button variant="danger" onClick={logout}>Log out</Button>;
}
