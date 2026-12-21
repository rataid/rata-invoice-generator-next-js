import { Button } from '@/components/ui/Button';

interface Props {
  disabled: boolean;
  busy: boolean;
  reason: string;
  onDownload: () => void;
  className?: string;
}

export function DownloadButton({ disabled, busy, reason, onDownload, className }: Props) {
  return (
    <Button variant="primary" className={className} disabled={disabled || busy} title={reason || undefined} onClick={onDownload}>
      {busy ? 'Creating PDF...' : 'Download PDF'}
    </Button>
  );
}
