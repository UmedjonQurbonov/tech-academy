import { Alert } from '../ui/alert.tsx';
import { Button } from '../ui/button.tsx';
import { commonText } from '../../i18n/index.ts';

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
