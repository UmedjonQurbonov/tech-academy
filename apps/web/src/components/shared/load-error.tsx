import { Alert } from '../ui/alert.tsx';
import { Button } from '../ui/button.tsx';

export function LoadError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="space-y-4">
      <Alert tone="error">{error.message}</Alert>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
