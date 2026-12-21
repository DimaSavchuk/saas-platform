import { describe, expect, it } from 'vitest';
import { PASSWORD, api, auth, registerOwner } from './helpers.js';

const register = (email: string) =>
  api.post('/api/auth/register').send({
    name: 'Invited',
    email,
    password: PASSWORD,
    organizationName: 'Own Org',
  });

describe('invitations', () => {
  it('accepts invitation only once and only by invited email', async () => {
    const owner = await registerOwner('Acme');

    const invite = await api
      .post(`/api/orgs/${owner.slug}/invitations`)
      .set(auth(owner.token))
      .send({ email: 'new@test.test', role: 'MEMBER' });
    const duplicate = await api
      .post(`/api/orgs/${owner.slug}/invitations`)
      .set(auth(owner.token))
      .send({ email: 'new@test.test', role: 'MEMBER' });

    const { token } = invite.body.data;
    const stranger = await register('stranger@test.test');
    const invited = await register('new@test.test');

    const wrongUser = await api
      .post(`/api/invitations/${token}/accept`)
      .set(auth(stranger.body.data.accessToken));
    const accepted = await api
      .post(`/api/invitations/${token}/accept`)
      .set(auth(invited.body.data.accessToken));
    const reused = await api
      .post(`/api/invitations/${token}/accept`)
      .set(auth(invited.body.data.accessToken));

    expect(invite.status).toBe(201);
    expect(duplicate.status).toBe(409);
    expect(wrongUser.status).toBe(403);
    expect(accepted.status).toBe(200);
    expect(accepted.body.data.role).toBe('MEMBER');
    expect(reused.status).toBe(404);
  });

  it('revoked invitation cannot be previewed', async () => {
    const owner = await registerOwner('Acme');

    const invite = await api
      .post(`/api/orgs/${owner.slug}/invitations`)
      .set(auth(owner.token))
      .send({ email: 'x@test.test', role: 'VIEWER' });
    const revoke = await api
      .delete(
        `/api/orgs/${owner.slug}/invitations/${invite.body.data.invitation.id}`
      )
      .set(auth(owner.token));
    const preview = await api.get(`/api/invitations/${invite.body.data.token}`);

    expect(revoke.status).toBe(204);
    expect(preview.status).toBe(404);
  });
});
