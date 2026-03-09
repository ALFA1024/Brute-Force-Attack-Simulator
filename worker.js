const crypto = require('crypto');
const { parentPort } = require('worker_threads');

let hashToBreak = '';
let hashType = 'md5';

parentPort.on('message', (message) => {
    hashToBreak = message.hash;
    hashType = message.hashType;
    const passwords = message.passwords;

    let attempts = 0;
    const batchSize = 1000;

    for (let i = 0; i < passwords.length; i++) {
        const password = passwords[i];
        const hash = hashPassword(password, hashType);

        if (hash === hashToBreak) {
            parentPort.postMessage({
                type: 'found',
                password: password
            });
            process.exit(0);
        }

        attempts++;
        if (attempts % batchSize === 0) {
            parentPort.postMessage({
                type: 'progress',
                count: batchSize
            });
        }
    }

    // Send remaining attempts
    if (attempts % batchSize !== 0) {
        parentPort.postMessage({
            type: 'progress',
            count: attempts % batchSize
        });
    }

    process.exit(0);
});

function hashPassword(password, algorithm) {
    switch (algorithm.toLowerCase()) {
        case 'md5':
            return crypto.createHash('md5').update(password).digest('hex');
        case 'sha1':
            return crypto.createHash('sha1').update(password).digest('hex');
        case 'sha256':
            return crypto.createHash('sha256').update(password).digest('hex');
        case 'sha512':
            return crypto.createHash('sha512').update(password).digest('hex');
        default:
            return crypto.createHash('md5').update(password).digest('hex');
    }
}
