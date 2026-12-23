import { describe, expect, it } from 'vitest';
import { api, auth, registerOwner } from './helpers.js';

const TASKS = [
  { title: 'No date 1' },
  { title: 'Late', dueDate: '2026-03-01' },
  { title: 'Early', dueDate: '2026-01-01' },
  { title: 'No date 2' },
  { title: 'Middle', dueDate: '2026-02-01' },
];

describe('tasks sorting', () => {
  it('puts tasks without due date last and keeps pages consistent', async () => {
    const { slug, token } = await registerOwner('Acme');
    const project = await api
      .post(`/api/orgs/${slug}/projects`)
      .set(auth(token))
      .send({ name: 'Board' });

    for (const task of TASKS) {
      await api
        .post(`/api/orgs/${slug}/tasks`)
        .set(auth(token))
        .send({ projectId: project.body.data.id, ...task });
    }

    const getTitles = async (page: number) => {
      const res = await api
        .get(`/api/orgs/${slug}/tasks`)
        .query({ sort: 'dueDate', limit: 2, page })
        .set(auth(token));

      expect(res.body.pagination.total).toBe(TASKS.length);
      return res.body.data.map((task: { title: string }) => task.title);
    };

    expect(await getTitles(1)).toEqual(['Early', 'Middle']);
    expect(await getTitles(2)).toEqual(['Late', 'No date 2']);
    expect(await getTitles(3)).toEqual(['No date 1']);
  });
});
