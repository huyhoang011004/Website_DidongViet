import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { executeRevalidate } from '../lib/revalidate.ts';

describe('POST /api/revalidate (Spec-locked)', () => {
  it('returns 401 when x-revalidate-secret header is missing', () => {
    const result = executeRevalidate({
      providedSecret: null,
      expectedSecret: 'super-secret',
      body: { paths: ['/'] },
      revalidatePath: () => {},
      revalidateTag: () => {},
    });
    assert.equal(result.status, 401);
    assert.equal(result.body.success, false);
  });

  it('returns 401 when x-revalidate-secret header is wrong', () => {
    const result = executeRevalidate({
      providedSecret: 'wrong-secret',
      expectedSecret: 'super-secret',
      body: { paths: ['/'] },
      revalidatePath: () => {},
      revalidateTag: () => {},
    });
    assert.equal(result.status, 401);
    assert.equal(result.body.success, false);
  });

  it('returns 401 when server REVALIDATE_SECRET is not configured', () => {
    const result = executeRevalidate({
      providedSecret: 'anything',
      expectedSecret: '',
      body: { paths: ['/'] },
      revalidatePath: () => {},
      revalidateTag: () => {},
    });
    assert.equal(result.status, 401);
  });

  it('returns 200 and revalidates paths and tags when secret is valid', () => {
    const revalidatedPaths: string[] = [];
    const revalidatedTags: Array<{ tag: string; profile: string }> = [];

    const result = executeRevalidate({
      providedSecret: 'super-secret',
      expectedSecret: 'super-secret',
      body: { paths: ['/', '/dien-thoai'], tags: ['products'] },
      revalidatePath: (p) => revalidatedPaths.push(p),
      revalidateTag: (t, profile) => revalidatedTags.push({ tag: t, profile }),
    });

    assert.equal(result.status, 200);
    assert.equal(result.body.success, true);
    assert.deepEqual(revalidatedPaths, ['/', '/dien-thoai']);
    assert.deepEqual(revalidatedTags, [{ tag: 'products', profile: 'max' }]);
  });
});
