const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { randomUUID } = require('node:crypto');

const USERS_FILE = process.env.AUTH_USERS_FILE ||
    path.join(os.homedir(), '.local/state/wt2-music-library/users.json');

async function readUsers() {
    try {
        const data = JSON.parse(
            await fs.readFile(USERS_FILE, 'utf8')
        );

        if (!Array.isArray(data.users)) {
            throw new Error('Invalid users database');
        }

        return data.users;
    } catch (err) {
        if (err.code === 'ENOENT') return [];
        throw err;
    }
}

async function writeUsers(users) {
    const dir = path.dirname(USERS_FILE);

    await fs.mkdir(dir, {
        recursive: true,
        mode: 0o700
    });

    const tempFile = `${USERS_FILE}.${randomUUID()}.tmp`;

    try {
        await fs.writeFile(
            tempFile,
            JSON.stringify({ users }, null, 2),
            { mode: 0o600, flag: 'wx' }
        );

        await fs.rename(tempFile, USERS_FILE);
        await fs.chmod(USERS_FILE, 0o600);
    } finally {
        await fs.rm(tempFile, { force: true });
    }
}

module.exports = {
    readUsers,
    writeUsers
};
