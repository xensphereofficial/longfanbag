import test from 'node:test';
import assert from 'node:assert/strict';
import { buildQuotePagePath, parseRoute } from './router';

test('parseRoute resolves all corporate storefront routes, resources, and product detail paths', () => {
  assert.deepEqual(parseRoute('/'), { page: 'home' });
  assert.deepEqual(parseRoute('/products'), { page: 'products' });
  assert.deepEqual(parseRoute('/products/BLF-01'), { page: 'product-detail', modelCode: 'BLF-01' });
  assert.deepEqual(parseRoute('/why-us/'), { page: 'why-us' });
  assert.deepEqual(parseRoute('/process'), { page: 'process' });
  assert.deepEqual(parseRoute('/resources'), { page: 'resources' });
  assert.deepEqual(parseRoute('/resources/custom-backpack-sourcing-guide'), {
    page: 'resource-detail',
    slug: 'custom-backpack-sourcing-guide',
  });
  assert.deepEqual(parseRoute('/faq'), { page: 'faq' });
  assert.deepEqual(parseRoute('/contact'), { page: 'contact' });
  assert.deepEqual(parseRoute('/admin'), { page: 'admin', section: 'dashboard' });
  assert.deepEqual(parseRoute('/admin/dashboard'), { page: 'admin', section: 'dashboard' });
  assert.deepEqual(parseRoute('/admin/products'), { page: 'admin', section: 'products' });
  assert.deepEqual(parseRoute('/admin/quotes'), { page: 'admin', section: 'quotes' });
  assert.deepEqual(parseRoute('/admin/inquiries'), { page: 'admin', section: 'inquiries' });
  assert.deepEqual(parseRoute('/admin/settings'), { page: 'admin', section: 'settings' });
  assert.deepEqual(parseRoute('/admin/outbox'), { page: 'admin', section: 'outbox' });
  assert.deepEqual(parseRoute('/', '', '#admin'), { page: 'admin', section: 'dashboard' });
});

test('parseRoute parses /quote query params for reference, upload, and destination market flows', () => {
  const path = buildQuotePagePath('reference', 'BLF-02', 'Dark Green');
  const [pathname, search] = path.split('?');
  assert.deepEqual(parseRoute(pathname, `?${search}`), {
    page: 'quote',
    mode: 'reference',
    modelCode: 'BLF-02',
    color: 'Dark Green',
    market: undefined,
  });

  const marketPath = buildQuotePagePath('custom', undefined, undefined, 'Europe (EU)');
  const [mPathname, mSearch] = marketPath.split('?');
  assert.deepEqual(parseRoute(mPathname, `?${mSearch}`), {
    page: 'quote',
    mode: 'custom',
    modelCode: undefined,
    color: undefined,
    market: 'Europe (EU)',
  });

  assert.deepEqual(parseRoute('/quote', '?mode=upload'), {
    page: 'quote',
    mode: 'upload',
    modelCode: undefined,
    color: undefined,
    market: undefined,
  });

  assert.deepEqual(parseRoute('/unknown-path'), { page: 'not-found' });
  assert.deepEqual(parseRoute('/some/missing/page'), { page: 'not-found' });
});
