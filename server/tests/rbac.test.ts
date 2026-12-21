import { describe, expect, it } from 'vitest';
import { addMember, api, auth, registerOwner } from './helpers.js';

describe('rbac', () => {
  it('viewer can read but cannot create tasks', async () => {
    const owner = await registerOwner('Acme');
    const viewer = await addMember(owner.slug, 'VIEWER');
    const project = await api
      .post(`/api/orgs/${owner.slug}/projects`)
      .set(auth(owner.token))
      .send({ name: 'Board' });

    const read = await api
      .get(`/api/orgs/${owner.slug}/tasks`)
      .set(auth(viewer.token));
    const write = await api
      .post(`/api/orgs/${owner.slug}/tasks`)
      .set(auth(viewer.token))
      .send({ projectId: project.body.data.id, title: 'x' });

    expect(read.status).toBe(200);
    expect(write.status).toBe(403);
  });

  it('admin manages only lower roles', async () => {
    const owner = await registerOwner('Acme');
    const admin = await addMember(owner.slug, 'ADMIN');
    const member = await addMember(owner.slug, 'MEMBER');
    const ownerMembership = await api
      .get(`/api/orgs/${owner.slug}/members`)
      .set(auth(owner.token));
    const ownerMemberId = ownerMembership.body.data.find(
      (item: { role: string }) => item.role === 'OWNER'
    ).id;

    const setRole = (memberId: string, role: string) =>
      api
        .patch(`/api/orgs/${owner.slug}/members/${memberId}`)
        .set(auth(admin.token))
        .send({ role });

    expect((await setRole(member.membershipId, 'ADMIN')).status).toBe(403);
    expect((await setRole(ownerMemberId, 'MEMBER')).status).toBe(403);
    expect((await setRole(member.membershipId, 'VIEWER')).status).toBe(200);
  });

  it('last owner cannot leave, after transfer can', async () => {
    const owner = await registerOwner('Acme');
    const admin = await addMember(owner.slug, 'ADMIN');

    const blocked = await api
      .post(`/api/orgs/${owner.slug}/leave`)
      .set(auth(owner.token));
    const transfer = await api
      .post(`/api/orgs/${owner.slug}/transfer-ownership`)
      .set(auth(owner.token))
      .send({ memberId: admin.membershipId });
    const left = await api
      .post(`/api/orgs/${owner.slug}/leave`)
      .set(auth(owner.token));

    expect(blocked.status).toBe(409);
    expect(transfer.status).toBe(204);
    expect(left.status).toBe(204);
  });
});
