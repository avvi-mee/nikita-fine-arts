// Usage: npm run secrets -- "your admin password"
// Prints the values for Vercel and the lines for .env.local (where every $ must be escaped).
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Give a password of at least 10 characters:  npm run secrets -- "my long password"');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
const secret = randomBytes(32).toString("hex");
const backslash = String.fromCharCode(92);

console.log("\nFor Vercel (Settings → Environment Variables), paste these values as they are:\n");
console.log(`  ADMIN_PASSWORD_HASH = ${hash}`);
console.log(`  SESSION_SECRET      = ${secret}`);
console.log("\nFor .env.local on your computer, copy these two lines exactly:\n");
console.log(`ADMIN_PASSWORD_HASH=${hash.split("$").join(backslash + "$")}`);
console.log(`SESSION_SECRET=${secret}\n`);
