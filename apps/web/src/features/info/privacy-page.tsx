import { documents } from '../../i18n/documents.ts';
import { LegalPage } from './legal-page.tsx';

export const PrivacyPage = () => <LegalPage path="/privacy" text={documents.privacy} />;
