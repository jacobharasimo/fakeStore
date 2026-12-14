import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { server } from '@/__tests__/server';

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());

// `cacheLife` only works inside the Next runtime; `'use cache'` is an inert string under Vitest.
vi.mock('next/cache', () => ({ cacheLife: () => {} }));

// Browser code fetches relative URLs ("/api/..."); Node's fetch needs an absolute one.
const nodeFetch = globalThis.fetch;
globalThis.fetch = (input, init) =>
  nodeFetch(typeof input === 'string' && input.startsWith('/') ? new URL(input, window.location.origin) : input, init);
