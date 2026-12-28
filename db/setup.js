const fs = require('node:fs/promises');
const path = require('node:path');
const pool = require('./pool');

async function setup() {
    let client;

    try {
        client = await pool.connect();

        const schema = await fs.readFile(
            path.join(__dirname, 'schema.sql'), 'utf8'
        );

        const seed = await fs.readFile(
            path.join(__dirname, 'seed.sql'), 'utf8'
        );

        await client.query('BEGIN');

        await client.query(schema);
        console.log('Database schema created');

        await client.query(seed);
        console.log('Seed data inserted');

        await client.query('COMMIT');
        console.log('Database setup completed');
    } catch (error) {
        if (client) {
            await client.query('ROLLBACK');
        }

        throw error;
    } finally {
        if (client) client.release();
        await pool.end();
    }
}

setup().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
