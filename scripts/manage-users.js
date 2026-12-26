const bcrypt = require('bcryptjs');
const { readUsers, writeUsers } = require('../lib/auth-users');

const [command, username, role] = process.argv.slice(2);

const ROLES = ['admin', 'editor', 'demo'];

function hiddenInput(label) {
    if (!process.stdin.isTTY) {
        throw new Error('Interactive terminal required');
    }

    process.stdout.write(label);

    return new Promise((resolve, reject) => {
        const input = process.stdin;
        const wasRaw = Boolean(input.isRaw);
        let value = '';

        input.setEncoding('utf8');
        input.setRawMode(true);
        input.resume();

        function cleanup() {
            input.off('data', onData);
            input.setRawMode(wasRaw);
            input.pause();
            process.stdout.write('\n');
        }

        function onData(chunk) {
            for (const char of chunk) {
                if (char === '\u0003') {
                    cleanup();
                    reject(new Error('Cancelled'));
                    return;
                }

                if (char === '\r' || char === '\n') {
                    cleanup();
                    resolve(value);
                    return;
                }

                if (char === '\u007f' || char === '\b') {
                    value = value.slice(0, -1);
                } else if (char >= ' ') {
                    value += char;
                }
            }
        }

        input.on('data', onData);
    });
}

async function getPassword() {
    const password = await hiddenInput('Password: ');
    const confirmation = await hiddenInput('Confirm password: ');

    if (password !== confirmation) {
        throw new Error('Passwords do not match');
    }

    if (
        password.length < 12 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        throw new Error(
            'Password must be at least 12 characters and at most 72 UTF-8 bytes'
        );
    }

    return password;
}

async function main() {
    const users = await readUsers();

    if (command === 'list') {
        console.table(
            users.map(({ username, role }) => ({
                username,
                role
            }))
        );
        return;
    }

    if (
        !username ||
        !/^[a-z][a-z0-9_-]{2,31}$/.test(username)
    ) {
        throw new Error(
            'Username must be 3-32 lowercase letters, digits, _ or -'
        );
    }

    const existing = users.find(
        user => user.username === username
    );

    if (command === 'add') {
        if (!ROLES.includes(role)) {
            throw new Error(
                `Role must be: ${ROLES.join(', ')}`
            );
        }

        if (existing) {
            throw new Error('User already exists');
        }

        const password = await getPassword();

        users.push({
            username,
            role,
            passwordHash: await bcrypt.hash(password, 12),
            createdAt: new Date().toISOString()
        });

        await writeUsers(users);

        console.log(
            `User "${username}" created with role "${role}"`
        );
        return;
    }

    if (command === 'password') {
        if (!existing) {
            throw new Error('User not found');
        }

        const password = await getPassword();

        existing.passwordHash = await bcrypt.hash(
            password, 12
        );

        await writeUsers(users);

        console.log(
            `Password updated for "${username}"`
        );
        return;
    }

    throw new Error('Unknown command: use add, password or list');
}

main().catch(err => {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
});