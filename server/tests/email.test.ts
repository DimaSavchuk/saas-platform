import { afterEach, describe, expect, it, vi } from 'vitest';
import { ENV } from '../src/config/env.js';
import { api, auth, registerOwner } from './helpers.js';

const invite = async (organizationName: string) => {
  const { slug, token } = await registerOwner(organizationName);

  return api
    .post(`/api/orgs/${slug}/invitations`)
    .set(auth(token))
    .send({ email: 'new@test.test', role: 'MEMBER' });
};

describe('invitation email', () => {
  afterEach(() => {
    ENV.BREVO_API_KEY = undefined;
    ENV.MAIL_FROM = undefined;
    vi.unstubAllGlobals();
  });

  it('returns the link when email is not configured', async () => {
    const res = await invite('Acme');

    expect(res.status).toBe(201);
    expect(res.body.data.emailSent).toBe(false);
    expect(res.body.data.inviteUrl).toContain('/invite/');
  });

  it('sends an escaped email to the invited address', async () => {
    const fetchMock = vi.fn(
      async (_url: string, _init: { body: string }) =>
        new Response('{}', { status: 201 })
    );
    vi.stubGlobal('fetch', fetchMock);
    ENV.BREVO_API_KEY = 'test-key';
    ENV.MAIL_FROM = 'sender@test.test';

    const res = await invite('<b>Acme</b>');
    const body = JSON.parse(fetchMock.mock.calls[0]![1].body);

    expect(res.body.data.emailSent).toBe(true);
    expect(body.to).toEqual([{ email: 'new@test.test' }]);
    expect(body.htmlContent).toContain('&lt;b&gt;Acme&lt;/b&gt;');
    expect(body.htmlContent).toContain('/invite/');
  });

  it('keeps the invitation and returns the link when sending fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 401 }))
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
    ENV.BREVO_API_KEY = 'bad-key';
    ENV.MAIL_FROM = 'sender@test.test';

    const res = await invite('Acme');

    expect(res.status).toBe(201);
    expect(res.body.data.emailSent).toBe(false);
    expect(res.body.data.inviteUrl).toContain('/invite/');
  });
});
