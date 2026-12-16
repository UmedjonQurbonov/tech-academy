import { documents } from '@/shared/documents';
import { LegalPage } from './legal-page.tsx';

export const PrivacyPage = () => <LegalPage path="/privacy" text={documents.privacy} />;
