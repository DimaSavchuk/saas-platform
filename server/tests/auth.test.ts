import { describe, expect, it } from 'vitest';
import { PASSWORD, api, auth, registerOwner } from './helpers.js';

describe('auth', () => {
  it('registers user with organization and hides password hash', async () => {
    const res = await api.post('/api/auth/register').send({
      name: 'Dima',
      email: 'Dima@Test.test',
      password: PASSWORD,
      organizationName: 'Dima Studio',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.user.email).toBe('dima@test.test');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.organization.slug).toBe('dima-studio');
    expect(res.get('Set-Cookie')?.[0]).toMatch(/refreshToken=.*HttpOnly/);
  });

  it('rejects duplicate email', async () => {
    const { email } = await registerOwner();

    const res = await api.post('/api/auth/register').send({
      name: 'Copy',
      email,
      password: PASSWORD,
      organizationName: 'Copy',
    });

    expect(res.status).toBe(409);
  });

  it('returns the same error for wrong password and unknown email', async () => {
    const { email } = await registerOwner();

    const wrongPassword = await api
      .post('/api/auth/login')
      .send({ email, password: 'Wrong1234' });
    const unknownEmail = await api
      .post('/api/auth/login')
      .send({ email: 'nobody@test.test', password: PASSWORD });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });

  it('rotates refresh token and rejects the old one', async () => {
    const { cookies } = await registerOwner();

    const first = await api.post('/api/auth/refresh').set('Cookie', cookies);
    const reused = await api.post('/api/auth/refresh').set('Cookie', cookies);

    expect(first.status).toBe(200);
    expect(first.body.data.accessToken).toBeTypeOf('string');
    expect(reused.status).toBe(401);
  });

  it('requires token for current user', async () => {
    const { token } = await registerOwner();

    expect((await api.get('/api/auth/current')).status).toBe(401);

    const res = await api.get('/api/auth/current').set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.data.organizations[0].role).toBe('OWNER');
  });
});
