const crypto = require('crypto');
const { Worker } = require('worker_threads');
const path = require('path');
const fs = require('fs');

class BruteForceCracker {
    constructor(options = {}) {
        this.hashToBreak = options.hashToBreak || '';
        this.hashType = options.hashType || 'md5';
        this.wordlistPath = options.wordlistPath || './wordlists/common.txt';
        this.numWorkers = options.numWorkers || 4;
        this.stats = {
            startTime: null,
            endTime: null,
            attemptedPasswords: 0,
            totalPasswords: 0,
            found: false,
            password: null,
            duration: 0,
            attemptRate: 0
        };
        this.workers = [];
        this.activeWorkers = 0;
    }

    /**
     * Hash a password using specified algorithm
     */
    hashPassword(password, algorithm = this.hashType) {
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

    /**
     * Count total lines in wordlist
     */
    countPasswordsInWordlist() {
        return new Promise((resolve, reject) => {
            let count = 0;
            fs.createReadStream(this.wordlistPath)
                .on('data', (buffer) => {
                    count += buffer.toString().split('\n').length;
                })
                .on('end', () => resolve(count - 1)) // -1 for last empty line
                .on('error', reject);
        });
    }

    /**
     * Get passwords for a specific worker
     */
    getPasswordBatch(startLine, batchSize) {
        return new Promise((resolve, reject) => {
            const passwords = [];
            let currentLine = 0;
            const lines = fs.readFileSync(this.wordlistPath, 'utf-8').split('\n');

            for (let i = startLine; i < startLine + batchSize && i < lines.length; i++) {
                const pass = lines[i].trim();
                if (pass) passwords.push(pass);
            }

            resolve(passwords);
        });
    }

    /**
     * Crack password using multi-threaded approach
     */
    async crack() {
        console.log('\n=== BRUTE FORCE PASSWORD CRACKER ===');
        console.log(`Target Hash: ${this.hashToBreak}`);
        console.log(`Hash Type: ${this.hashType.toUpperCase()}`);
        console.log(`Wordlist: ${this.wordlistPath}`);
        console.log(`Workers: ${this.numWorkers}\n`);

        this.stats.startTime = Date.now();

        // Count total passwords
        try {
            this.stats.totalPasswords = await this.countPasswordsInWordlist();
            console.log(`Total passwords to try: ${this.stats.totalPasswords}\n`);
        } catch (err) {
            console.error('Error reading wordlist:', err.message);
            return;
        }

        return new Promise((resolve, reject) => {
            const passwordsPerWorker = Math.ceil(this.stats.totalPasswords / this.numWorkers);
            let completedWorkers = 0;

            for (let i = 0; i < this.numWorkers; i++) {
                const startLine = i * passwordsPerWorker;
                this.createWorker(i, startLine, passwordsPerWorker)
                    .then((result) => {
                        completedWorkers++;
                        if (result.found) {
                            this.stats.password = result.password;
                            this.stats.found = true;
                            // Terminate remaining workers
                            this.workers.forEach(w => w.terminate());
                        }
                        if (completedWorkers === this.numWorkers || this.stats.found) {
                            this.finishCracking();
                            resolve(this.stats);
                        }
                    })
                    .catch(reject);
            }
        });
    }

    /**
     * Create and manage a worker thread
     */
    createWorker(workerId, startLine, batchSize) {
        return new Promise((resolve, reject) => {
            const worker = new Worker(path.join(__dirname, 'worker.js'));
            this.workers.push(worker);

            const passwords = fs.readFileSync(this.wordlistPath, 'utf-8')
                .split('\n')
                .slice(startLine, startLine + batchSize)
                .map(p => p.trim())
                .filter(p => p);

            worker.on('message', (message) => {
                if (message.type === 'progress') {
                    this.stats.attemptedPasswords += message.count;
                    process.stdout.write(`\rAttempts: ${this.stats.attemptedPasswords}/${this.stats.totalPasswords}`);
                } else if (message.type === 'found') {
                    resolve({ found: true, password: message.password });
                }
            });

            worker.on('error', reject);
            worker.on('exit', (code) => {
                if (code !== 0 && !this.stats.found) {
                    resolve({ found: false });
                }
            });

            worker.postMessage({
                hash: this.hashToBreak,
                hashType: this.hashType,
                passwords: passwords
            });
        });
    }

    /**
     * Finish cracking and display results
     */
    finishCracking() {
        this.stats.endTime = Date.now();
        this.stats.duration = ((this.stats.endTime - this.stats.startTime) / 1000).toFixed(2);
        this.stats.attemptRate = (this.stats.attemptedPasswords / this.stats.duration).toFixed(0);

        console.log('\n\n=== RESULTS ===');
        if (this.stats.found) {
            console.log(`✓ Password FOUND: "${this.stats.password}"`);
        } else {
            console.log(`✗ Password NOT found`);
        }
        console.log(`Attempts: ${this.stats.attemptedPasswords}`);
        console.log(`Duration: ${this.stats.duration}s`);
        console.log(`Attempt Rate: ${this.stats.attemptRate} pwd/sec`);
        console.log(`\n`);
    }
}

module.exports = BruteForceCracker;
