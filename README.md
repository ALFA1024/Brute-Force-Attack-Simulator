# Brute Force Attack Simulator

An educational Node.js application that demonstrates password cracking using brute force attacks with multi-threaded processing.

## Features

✅ **Dictionary/Wordlist Attacks** - Try passwords from a configurable wordlist  
✅ **Multi-Threading** - Parallel processing using Node.js Worker Threads (default: 4 workers)  
✅ **Multiple Hash Algorithms** - Support for MD5, SHA1, SHA256, SHA512  
✅ **Progress Tracking** - Real-time display of password attempts  
✅ **Detailed Reporting** - Statistics including attack rate, duration, and success metrics  
✅ **Interactive & Demo Modes** - Test with your own passwords or run included demo

## Project Structure

```
brute-force-attack-simulator/
├── src/
│   ├── index.js          # Main BruteForceCracker class
│   ├── worker.js         # Worker thread for parallel cracking
│   ├── demo.js           # Demo script with pre-configured test
│   └── test.js           # Interactive test script
├── wordlists/
│   └── common.txt        # Dictionary of common passwords
├── package.json          # Project dependencies
└── README.md             # This file
```

## Installation

1. Clone or navigate to the project directory
2. Install dependencies:

```bash
npm install
```

## Usage

### Option 1: Run the Demo

See a quick demonstration with a pre-configured password:

```bash
npm run demo
```

**Example Output:**
```
Target Password: "password123"
MD5 Hash: 482c811da5d5b4bc6d497ffa98491e38

Attempts: 153/250
✓ Password FOUND: "password123"
Duration: 0.42s
Attempt Rate: 364 pwd/sec
```

### Option 2: Interactive Test

Test with your own custom password:

```bash
npm run test
```

**Interactive Prompts:**
- Enter a password to hash
- Select hash algorithm (md5/sha1/sha256/sha512)
- Set number of worker threads

### Option 3: Use as a Module

```javascript
const BruteForceCracker = require('./src/index');
const path = require('path');

const cracker = new BruteForceCracker({
  hashToBreak: '482c811da5d5b4bc6d497ffa98491e38',
  hashType: 'md5',
  wordlistPath: path.join(__dirname, 'wordlists/common.txt'),
  numWorkers: 4
});

cracker.crack().then((results) => {
  console.log(`Password found: ${results.password}`);
  console.log(`Duration: ${results.duration}s`);
  console.log(`Attempt rate: ${results.attemptRate} pwd/sec`);
});
```

## API Reference

### BruteForceCracker Class

#### Constructor Options

```javascript
{
  hashToBreak: string,        // Target hash to crack
  hashType: string,           // Hash algorithm: 'md5', 'sha1', 'sha256', 'sha512'
  wordlistPath: string,       // Path to wordlist file
  numWorkers: number          // Number of parallel worker threads (default: 4)
}
```

#### Methods

**`crack()`** - Starts the brute force attack
- Returns: `Promise<stats>` containing:
  - `found` (boolean) - Whether password was cracked
  - `password` (string) - Cracked password (if found)
  - `attemptedPasswords` (number) - Total attempts made
  - `duration` (string) - Time taken in seconds
  - `attemptRate` (string) - Passwords per second

**`hashPassword(password, algorithm)`** - Hash a password
- Returns: `string` - Hexadecimal hash

## Performance Tips

- **Increase Workers**: Use more worker threads for faster cracking on multi-core systems
- **Optimize Wordlist**: Place most likely passwords at the beginning of wordlist
- **Hash Algorithm**: MD5 is fastest, SHA512 is slowest but more secure

## Supported Hash Types

- MD5 - Fast, unsecured (vulnerable) ⚠️
- SHA1 - Medium speed, insecure ⚠️
- SHA256 - Good balance of speed and security
- SHA512 - Slower, very secure

## Educational Use Case

This simulator demonstrates:
- How dictionary attacks work
- Password hash vulnerabilities
- Multi-threaded parallel processing
- Attack rate calculations
- Why strong, unique passwords matter

## ⚠️ Legal & Ethical Notice

**This tool is for EDUCATIONAL PURPOSES ONLY.**

- Use only on systems you own or have explicit permission to test
- Unauthorized access to computer systems is illegal
- This tool is not for malicious purposes
- Educational institutions should emphasize responsible security practices

## Disclaimer

Users are responsible for compliance with all applicable laws and regulations. Misuse of this tool is strictly prohibited.

## License

MIT License - Feel free to modify and distribute for educational purposes.

## Next Steps

Consider enhancing the simulator with:
- Rainbow table support
- Custom hash functions
- GPU acceleration
- Database integration
- Web-based UI
- Distributed cracking across networks

---

**Remember**: Strong passwords with proper hashing (bcrypt, Argon2) are your first defense against brute force attacks! 🔐
