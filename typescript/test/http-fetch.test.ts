// @license
// Copyright (c) 2026 ggsuite
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import { describe, expect, test } from 'vitest';

import { createFetchHttp, type FetchLike } from '../http-fetch.js';

describe('createFetchHttp(fetchImpl)', () => {
  test('sends method, headers and body and returns status and text', async () => {
    const calls: unknown[] = [];
    const fake: FetchLike = async (url, init) => {
      calls.push({ url, init });
      return { status: 201, text: async () => 'created' };
    };

    const http = createFetchHttp(fake);
    const answer = await http.send(
      'POST',
      'https://jira.example.com/rest/api/2/issue',
      { Accept: 'application/json' },
      '{"a":1}',
    );

    expect(answer).toEqual({ status: 201, body: 'created' });
    expect(calls).toEqual([
      {
        url: 'https://jira.example.com/rest/api/2/issue',
        init: {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: '{"a":1}',
        },
      },
    ]);
  });

  test('sends no body for a request without one', async () => {
    let seen: Parameters<FetchLike>[1] | undefined;
    const http = createFetchHttp(async (_url, init) => {
      seen = init;
      return { status: 404, text: async () => '' };
    });

    expect(await http.send('GET', 'https://x', {}, null)).toEqual({
      status: 404,
      body: '',
    });
    expect(seen).toEqual({ method: 'GET', headers: {} });
  });

  test('uses the global fetch by default', () => {
    expect(typeof createFetchHttp().send).toBe('function');
  });
});
