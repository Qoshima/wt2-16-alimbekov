const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { mkdtempSync, mkdirSync } = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const bcrypt = require('bcryptjs');
const request = require('supertest');

// Isolated test storage: real accounts are untouched.
const testDir = mkdtempSync(
    path.join(os.tmpdir(), 'wt2-auth-test-')
);

const sessionDir = path.join(testDir, 'sessions');
mkdirSync(sessionDir);

process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'test-only-secret-not-for-production-123456789';
process.env.AUTH_USERS_FILE = path.join(testDir, 'users.json');
process.env.SESSION_DATA_DIR = sessionDir;

const app = require('../app');
const { writeUsers } = require('../lib/auth-users');

before(async () => {
    await writeUsers([
        {
            username: 'testadmin',
            role: 'admin',
            passwordHash: await bcrypt.hash('AdminTestPassword123!', 8)
        },
        {
            username: 'testguest',
            role: 'demo',
            passwordHash: await bcrypt.hash('GuestTestPassword123!', 8)
        }
    ]);
});

after(async () => {
    await fs.rm(testDir, {
        recursive: true,
        force: true
    });
});

async function login(agent, username, password) {
    const page = await agent.get('/login').expect(200);

    const match = page.text.match(
        /name="_csrf"\s+value="([a-f0-9]{64})"/
    );

    assert.ok(match, 'Login form must contain CSRF token');

    await agent.post('/login')
        .type('form')
        .send({
            username,
            password,
            _csrf: match[1]
        })
        .expect(303);
}

test('Anonymous users cannot access protected pages', async () => {
    await request(app)
        .get('/tracks')
        .expect(302)
        .expect('Location', '/login');

    await request(app)
        .get('/api/tracks')
        .expect(401);
});

test('Demo user cannot modify tracks', async () => {
    const agent = request.agent(app);

    await login(
        agent,
        'testguest',
        'GuestTestPassword123!'
    );

    await agent.get('/tracks').expect(200);
    await agent.get('/tracks/new').expect(403);

    await agent.post('/tracks')
        .type('form')
        .send({ title: 'Unauthorized Track' })
        .expect(403);
});

test('Admin can access create form but CSRF is required', async () => {
    const agent = request.agent(app);

    await login(
        agent,
        'testadmin',
        'AdminTestPassword123!'
    );

    await agent.get('/tracks/new').expect(200);

    await agent.post('/tracks')
        .type('form')
        .send({ title: 'Missing CSRF Token' })
        .expect(403);
});

test('Login rejects incorrect password', async () => {
    const agent = request.agent(app);

    // Open login page and obtain CSRF token.
    const page = await agent.get('/login').expect(200);

    const match = page.text.match(
        /name="_csrf"\s+value="([a-f0-9]{64})"/
    );

    assert.ok(match, 'CSRF token must exist');

    // Attempt login using an incorrect password.
    await agent.post('/login')
        .type('form')
        .send({
            username: 'testadmin',
            password: 'WrongPassword123!',
            _csrf: match[1]
        })
        .expect(401);

    // The user must remain unauthenticated.
    await agent.get('/tracks')
        .expect(302)
        .expect('Location', '/login');
});
