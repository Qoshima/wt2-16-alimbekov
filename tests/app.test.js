const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wt2-a2-'));

fs.copyFileSync(
    path.join(__dirname, '../data/tracks.json'),
    path.join(testDir, 'tracks.json')
);

process.env.TRACKS_DATA_FILE = path.join(testDir, 'tracks.json');
process.env.HISTORY_DATA_DIR = testDir;

const app = require('../app');

after(() => fs.rmSync(testDir, { recursive: true, force: true }));

test('GET /api/tracks returns tracks', async () => {
    const res = await request(app)
        .get('/api/tracks')
        .expect(200);

    assert.ok(Array.isArray(res.body));
    assert.ok(res.body.length >= 8);
});

test('GET /api/tracks?q=Linkin returns filtered tracks', async () => {
    const res = await request(app)
        .get('/api/tracks?q=Linkin')
        .expect(200);

    assert.ok(Array.isArray(res.body));
    assert.ok(res.body.length > 0);
    res.body.forEach(track => {
        const searchTerms = [track.title, track.artist, track.album].join(' ').toLowerCase();
        assert.ok(searchTerms.includes('linkin'));
    });
});

test('GET /api/tracks?genre=Electronic returns filtered tracks', async () => {
    const res = await request(app)
        .get('/api/tracks?genre=Electronic')
        .expect(200);

    assert.ok(Array.isArray(res.body));
    assert.ok(res.body.length > 0);
    res.body.forEach(track => {
        assert.equal(track.genre, 'Electronic');
    });
});

test('GET /api/tracks?sort=unknown returns 400', async () => {
    await request(app)
        .get('/api/tracks?sort=unknown')
        .expect(400);
});

test('GET /api/tracks/unknown returns 404', async () => {
    await request(app)
        .get('/api/tracks/unknown')
        .expect(404);
});

test('POST /tracks with empty fields returns 400', async () => {
    await request(app)
        .post('/tracks')
        .type('form')
        .send({ title: '' })
        .expect(400);
});

test('GET /api/calculate with valid parameters returns 200', async () => {
    const res = await request(app)
        .get('/api/calculate?bpm=120&timeSignature=4/4&bars=4')
        .expect(200);

    assert.ok(res.body.input);
    assert.ok(res.body.result);
    assert.equal(res.body.input.bpm, 120);
    assert.equal(res.body.input.timeSignature, '4/4');
    assert.equal(res.body.input.bars, 4);

    assert.equal(res.body.result.msPerBeat, 500);
    assert.equal(res.body.result.totalTime, 8);
});
