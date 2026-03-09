const crypto = require('crypto');
const BruteForceCracker = require('./index');
const path = require('path');

// Demo: Create a target password and its hash
const targetPassword = 'password123';
const targetHash = crypto.createHash('md5').update(targetPassword).digest('hex');

console.log('╔════════════════════════════════════════════════════════╗');
console.log('║     BRUTE FORCE PASSWORD CRACKER - DEMO               ║');
console.log('╚════════════════════════════════════════════════════════╝');
console.log('\n📝 Demo Setup:');
console.log(`   Target Password: "${targetPassword}"`);
console.log(`   MD5 Hash: ${targetHash}\n`);

// Create cracker instance
const cracker = new BruteForceCracker({
    hashToBreak: targetHash,
    hashType: 'md5',
    wordlistPath: path.join(__dirname, '../wordlists/common.txt'),
    numWorkers: 4
});

// Run the cracker
cracker.crack().then((results) => {
    console.log('📊 ATTACK STATISTICS:');
    console.log(`   Total Passwords Tried: ${results.attemptedPasswords}`);
    console.log(`   Total Time: ${results.duration}s`);
    console.log(`   Attack Rate: ${results.attemptRate} passwords/second`);
    console.log(`   Success: ${results.found ? '✓ YES' : '✗ NO'}`);
    if (results.found) {
        console.log(`   Cracked Password: "${results.password}"`);
    }
}).catch((err) => {
    console.error('Error during cracking:', err.message);
});
