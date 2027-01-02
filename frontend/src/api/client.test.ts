import { beforeEach, describe, expect, it, vi } from 'vitest';

const fetchMock = vi.hoisted(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
  const fn = vi.fn();
  vi.stubGlobal('fetch', fn);
  return fn;
});

import { ApiError, api, getBlob, setTokens } from './client';
import { orgsApi } from './orgs.api';

const json = (status: number, body: unknown) =>
  ({ ok: status < 400, status, json: async () => body }) as Response;

describe('getBlob', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    setTokens('old-access', 'refresh');
  });

  it('returns the file', async () => {
    const blob = new Blob(['x']);
    fetchMock.mockResolvedValue({ ok: true, status: 200, blob: async () => blob } as Response);
    expect(await getBlob('/api/attachments/a')).toBe(blob);
  });

  it('refreshes an expired token once and retries with the new one', async () => {
    const blob = new Blob(['x']);
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 401 } as Response)
      .mockResolvedValueOnce(json(200, { accessToken: 'new-access', refreshToken: 'refresh2' }))
      .mockResolvedValueOnce({ ok: true, status: 200, blob: async () => blob } as Response);
    expect(await getBlob('/api/attachments/a')).toBe(blob);
    expect(fetchMock.mock.calls[1][0]).toBe('/api/auth/refresh');
    expect(fetchMock.mock.calls[2][1].headers.Authorization).toBe('Bearer new-access');
  });

  it('sends the headers it is given, on the retry as well', async () => {
    const blob = new Blob(['x']);
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 401 } as Response)
      .mockResolvedValueOnce(json(200, { accessToken: 'new-access', refreshToken: 'refresh2' }))
      .mockResolvedValueOnce({ ok: true, status: 200, blob: async () => blob } as Response);
    const init = { headers: { 'X-Requested-With': 'XMLHttpRequest' } };
    await getBlob('/api/projects/p/issues/export', init);
    expect(fetchMock.mock.calls[2][1].headers['X-Requested-With']).toBe('XMLHttpRequest');
  });

  it('throws an error carrying the status, which the query retry predicate reads', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 404 } as Response);
    await expect(getBlob('/api/attachments/a')).rejects.toMatchObject({ status: 404 });
  });
});

describe('api errors', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    setTokens('access', 'refresh');
  });

  it('carries the message, code and details of the server error', async () => {
    fetchMock.mockResolvedValue(
      json(409, {
        error: {
          message: 'Not installed',
          code: 'GITHUB_APP_NOT_INSTALLED',
          details: { installUrl: 'https://github.com/apps/x/installations/new' },
        },
      }),
    );
    const error = await api('/projects/p/github').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 409,
      message: 'Not installed',
      code: 'GITHUB_APP_NOT_INSTALLED',
      details: { installUrl: 'https://github.com/apps/x/installations/new' },
    });
  });
});

describe('a path that climbs out of its endpoint', () => {
  beforeEach(() => fetchMock.mockReset());

  it.each([
    '/invitations/../agent-approvals/a1/approve?/accept',
    '/invitations/%2e%2E/agent-approvals/a1/approve',
    '/invitations/.%2e/x',
    '/invitations/..\\x',
    '/invitations/.\t./x',
    '/forms/..',
  ])('sends nothing for %j', async (path) => {
    await expect(api(path, { method: 'POST' })).rejects.toThrow('Invalid path');
    await expect(getBlob(path)).rejects.toThrow('Invalid path');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('leaves dots in names and queries alone', async () => {
    fetchMock.mockResolvedValue(json(200, {}));
    await api('/wiki/v1..v2/a.b?q=../x');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

it('accepts an invitation under its own endpoint, whatever its token holds', async () => {
  fetchMock.mockReset().mockResolvedValue(json(200, {}));
  await orgsApi.acceptInvitation('../agent-approvals/a1/approve?');
  expect(fetchMock.mock.calls[0][0]).toBe(
    '/api/invitations/..%2Fagent-approvals%2Fa1%2Fapprove%3F/accept',
  );
});
