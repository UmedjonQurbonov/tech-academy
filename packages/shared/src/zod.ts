import { z } from 'zod';

// By default Zod tries to compile code from text, which the Content-Security-Policy of the site
// forbids and the browser reports.
z.config({ jitless: true });

export { z };
