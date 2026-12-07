// @license
// Copyright (c) 2026 ggsuite
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

// The HTTP requests of gg, sent with `fetch` — available under Node and
// in every browser.

import type { HttpHost } from './host.js';

/** The part of `fetch` {@link createFetchHttp} uses. */
export type FetchLike = (
  url: string,
  init: { method: string; headers: Record<string, string>; body?: string },
) => Promise<{ status: number; text(): Promise<string> }>;

/**
 * An {@link HttpHost} that sends every request with `fetch`.
 * @param fetchImpl - The `fetch` to use; defaults to the global one.
 */
export function createFetchHttp(
  fetchImpl: FetchLike = globalThis.fetch,
): HttpHost {
  return {
    async send(method, url, headers, body) {
      const response = await fetchImpl(url, {
        method,
        headers,
        ...(body === null ? {} : { body }),
      });
      return { status: response.status, body: await response.text() };
    },
  };
}
