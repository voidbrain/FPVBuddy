import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SAMPLE_STORE, serveDist } from './serve-dist.mjs';

test('the sample store answers /api/store as JSON, as the phone pages need it', async () => {
  const { server, origin } = await serveDist({ '/api/store': SAMPLE_STORE });
  try {
    const response = await globalThis.fetch(`${origin}/api/store`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /application\/json/);
    assert.equal((await response.json()).version, 1);
  } finally {
    server.close();
  }
});
