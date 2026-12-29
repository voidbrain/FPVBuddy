import { beforeEach } from 'vitest';

// Spec files can share one browser storage: each test opens the app on a new device, so the copy of a read that
// another test made (F-117-T12), or its language, never decides what a page shows.
beforeEach(() => localStorage.clear());
