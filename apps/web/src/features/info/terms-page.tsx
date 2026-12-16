import { documents } from '../../i18n/documents.ts';
import { LegalPage } from './legal-page.tsx';

export const TermsPage = () => <LegalPage path="/terms" text={documents.terms} />;
