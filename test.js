const crypto = require('crypto');
const readline = require('readline');
const BruteForceCracker = require('./index');
const path = require('path');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function askQuestion(question) {
    return new Promise((resolve) => {
        rl.question(question, resolve);
    });
}

async function main() {
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║   BRUTE FORCE PASSWORD CRACKER - INTERACTIVE TEST     ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    const password = await askQuestion('Enter a password to hash: ');
    const hashType = await askQuestion('Hash type (md5/sha1/sha256/sha512) [md5]: ') || 'md5';
    const numWorkers = parseInt(await askQuestion('Number of workers [4]: ')) || 4;

    // Hash the password
    const hash = hashPasswordCrypto(password, hashType);
    console.log(`\n📌 Target Hash (${hashType.toUpperCase()}): ${hash}`);
    console.log(`   Actual Password: "${password}"\n`);

    // Create and run cracker
    const cracker = new BruteForceCracker({
        hashToBreak: hash,
        hashType: hashType,
        wordlistPath: path.join(__dirname, '../wordlists/common.txt'),
        numWorkers: numWorkers
    });

    const results = await cracker.crack();

    // Display final stats
    console.log('📊 ATTACK STATISTICS:');
    console.log(`   Passwords Attempted: ${results.attemptedPasswords}`);
    console.log(`   Time Elapsed: ${results.duration}s`);
    console.log(`   Crack Rate: ${results.attemptRate} pwd/sec`);
    console.log(`   Status: ${results.found ? '✓ CRACKED' : '✗ FAILED'}`);
    if (results.found) {
        console.log(`   Cracked Password: "${results.password}"`);
    }

    rl.close();
}

function hashPasswordCrypto(password, algorithm) {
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

main().catch(console.error);
