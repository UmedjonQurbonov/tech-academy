import { documents } from '@/shared/documents';
import { LegalPage } from './legal-page.tsx';

export const TermsPage = () => <LegalPage path="/terms" text={documents.terms} />;
