import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../src/core/http/app';
import { GetUsers } from '../../src/modules/users/app/GetUsers';

describe('GET /health', () => {
  it('should return ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GetUsers service', () => {
  it('should return users from repository', async () => {
    const repo = { findAll: async () => [{ id: '1', name: 'Test', email: 't@test.com' }] };
    const service = new GetUsers(repo);
    const result = await service.execute();
    expect(result.length).toBe(1);
  });
});
