import { Types } from 'mongoose';
import { describe, expect, it } from 'vitest';
import { TaskModel } from '../src/models/index.js';
import { addMember, api, auth, registerOwner } from './helpers.js';

describe('tenant isolation', () => {
  it('hides other organizations behind 404', async () => {
    const acme = await registerOwner('Acme');
    const globex = await registerOwner('Globex');

    const res = await api.get(`/api/orgs/${acme.slug}`).set(auth(globex.token));

    expect(res.status).toBe(404);
  });

  it('does not expose tasks of another organization', async () => {
    const acme = await registerOwner('Acme');
    const globex = await registerOwner('Globex');

    const project = await api
      .post(`/api/orgs/${acme.slug}/projects`)
      .set(auth(acme.token))
      .send({ name: 'Secret' });
    const task = await api
      .post(`/api/orgs/${acme.slug}/tasks`)
      .set(auth(acme.token))
      .send({ projectId: project.body.data.id, title: 'Secret task' });

    const read = await api
      .get(`/api/orgs/${globex.slug}/tasks/${task.body.data.id}`)
      .set(auth(globex.token));
    const write = await api
      .post(`/api/orgs/${globex.slug}/tasks`)
      .set(auth(globex.token))
      .send({ projectId: project.body.data.id, title: 'hack' });
    const list = await api
      .get(`/api/orgs/${globex.slug}/tasks`)
      .set(auth(globex.token));

    expect(task.status).toBe(201);
    expect(read.status).toBe(404);
    expect(write.status).toBe(404);
    expect(list.body.pagination.total).toBe(0);
  });

  it('rejects assignee from another organization', async () => {
    const acme = await registerOwner('Acme');
    const stranger = await registerOwner('Stranger');
    await addMember(acme.slug, 'MEMBER');

    const project = await api
      .post(`/api/orgs/${acme.slug}/projects`)
      .set(auth(acme.token))
      .send({ name: 'Board' });
    const res = await api
      .post(`/api/orgs/${acme.slug}/tasks`)
      .set(auth(acme.token))
      .send({
        projectId: project.body.data.id,
        title: 'Task',
        assigneeId: stranger.userId,
      });

    expect(res.status).toBe(400);
  });

  it('tenant plugin blocks queries without organizationId', async () => {
    await expect(TaskModel.find({}).exec()).rejects.toThrow(
      'Tenant filter is missing'
    );
    await expect(
      TaskModel.find({ organizationId: new Types.ObjectId() }).exec()
    ).resolves.toEqual([]);
  });
});
