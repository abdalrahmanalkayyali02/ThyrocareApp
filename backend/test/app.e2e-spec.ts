import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import type { Connection } from 'mongoose';
import request from 'supertest';
import type { App } from 'supertest/types.js';

describe('API (e2e)', () => {
  let mongo: MongoMemoryServer;
  let app: INestApplication<App>;
  const user = { email: 'a@example.com', name: 'A', password: 'password-123' };

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    // Set before AppModule loads: never touch the real database from tests.
    process.env.DB_NOSQL = mongo.getUri('test');
    process.env.JWT_SECRET = 'test-secret-test-secret-test-secret';
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    await app.get<Connection>(getConnectionToken()).model('User').init();
  }, 600_000); // first run downloads the mongod binary

  afterAll(async () => {
    await app?.close();
    await mongo?.stop();
  });

  const post = (path: string, body: object) => request(app.getHttpServer()).post(path).send(body);

  it('GET / is public', () =>
    request(app.getHttpServer()).get('/').expect(200).expect('Hello World!'));

  it('register, me, login, refresh rotation, logout', async () => {
    const registered = await post('/auth/register', user).expect(201);
    await post('/auth/register', user).expect(409);

    await request(app.getHttpServer()).get('/auth/me').expect(401);
    const me = await request(app.getHttpServer())
      .get('/auth/me')
      .auth(registered.body.accessToken, { type: 'bearer' })
      .expect(200);
    expect(me.body).toEqual({ id: expect.any(String), email: user.email, name: 'A', role: 'user' });

    await post('/auth/login', { ...user, password: 'wrong' }).expect(401);
    const login = await post('/auth/login', user).expect(200);
    expect(login.body.expiresIn).toBe(86400);

    const first = login.body.refreshToken;
    const second = await post('/auth/refresh', { refreshToken: first }).expect(200);
    await post('/auth/refresh', { refreshToken: first }).expect(401); // reuse
    await post('/auth/refresh', { refreshToken: second.body.refreshToken }).expect(401); // family revoked

    await post('/auth/logout', { refreshToken: registered.body.refreshToken }).expect(204);
    await post('/auth/refresh', { refreshToken: registered.body.refreshToken }).expect(401);

    const logs = app.get<Connection>(getConnectionToken()).collection('audit_logs');
    expect(await logs.distinct('action')).toEqual(['auth.login', 'user.created']);
  });

  it('pages: public reads published only, only admin writes', async () => {
    const tokens = await post('/auth/register', { ...user, email: 'admin2@example.com' }).expect(201);
    const auth = { type: 'bearer' } as const;
    const token = tokens.body.accessToken as string;
    const server = app.getHttpServer();
    const page = { slug: 'p', title: 'T', summary: '', body: 'x', coverImage: null, order: 1, isPublished: false };

    await request(server).post('/admin/pages').send(page).expect(401);
    await request(server).post('/admin/pages').auth(token, auth).send(page).expect(403);
    await request(server).post('/files').auth(token, auth).expect(403);
    await app
      .get<Connection>(getConnectionToken())
      .collection('users')
      .updateOne({ email: 'admin2@example.com' }, { $set: { role: 'admin' } });

    const created = await request(server).post('/admin/pages').auth(token, auth).send(page).expect(201);
    await request(server).get('/pages/p').expect(404);

    const url = `/admin/pages/${created.body._id}`;
    const change = { ...page, title: 'New', isPublished: true, version: 0 };
    await request(server).put(url).auth(token, auth).send(change).expect(200);
    await request(server).put(url).auth(token, auth).send(change).expect(409); // stale version
    expect((await request(server).get('/pages/p').expect(200)).body.title).toBe('New');

    await request(server).delete(url).auth(token, auth).expect(204);
    await request(server).get('/pages/p').expect(404);

    await request(server)
      .post('/auth/change-password')
      .auth(token, auth)
      .send({ currentPassword: user.password, newPassword: 'another-password' })
      .expect(204);
    await post('/auth/refresh', { refreshToken: tokens.body.refreshToken }).expect(401);
  });

  it('settings: public read, admin write, stale version rejected', async () => {
    const server = app.getHttpServer();
    const auth = { type: 'bearer' } as const;
    const tokens = await post('/auth/register', { ...user, email: 'admin3@example.com' }).expect(201);
    const token = tokens.body.accessToken as string;
    const { body } = await request(server).get('/settings').expect(200);
    expect(body).toMatchObject({ siteName: 'Thyrocare', version: 0 });

    const change = { ...body, siteName: 'New name' };
    await request(server).put('/admin/settings').auth(token, auth).send(change).expect(403);
    await app
      .get<Connection>(getConnectionToken())
      .collection('users')
      .updateOne({ email: 'admin3@example.com' }, { $set: { role: 'admin' } });
    await app.get<Connection>(getConnectionToken()).model('Setting').init();
    await request(server).put('/admin/settings').auth(token, auth).send(change).expect(200);
    await request(server).put('/admin/settings').auth(token, auth).send(change).expect(409);
    expect((await request(server).get('/settings')).body).toMatchObject({ siteName: 'New name', version: 1 });
  });

  it('search is public and validated', async () => {
    const server = app.getHttpServer();
    await request(server).get('/pages/search?q=a').expect(400);
    const { body } = await request(server).get('/pages/search?q=zz').expect(200);
    expect(body).toEqual({ total: 0, results: [], topics: [] });
  });

  it('rejects a bad body', () => post('/auth/register', { email: 'x' }).expect(400));
});
