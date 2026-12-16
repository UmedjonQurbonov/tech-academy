import { commonText } from '@/shared/i18n';
import { Alert } from './alert.tsx';
import { Button } from './button.tsx';

export function LoadError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="space-y-4">
      <Alert tone="error">{error.message}</Alert>
      <Button variant="secondary" onClick={onRetry}>
        {commonText().tryAgain}
      </Button>
    </div>
  );
}
