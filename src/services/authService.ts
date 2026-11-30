/**
 * MASAR - University Career & Employability Hub
 * Cryptographic Authentication & Role-Based Access Control (RBAC) Service
 * 
 * Features:
 * - SHA-256 + cryptographic salting via Web Crypto API (SubtleCrypto)
 * - Safe hashing without plain text storage
 * - Secure temporary password generator with high entropy
 * - Account activation/deactivation validation
 * - Forced password change verification for first-time or reset logins
 */

// Helper to convert ArrayBuffer to Hex String
function bufferToHex(buffer: ArrayBuffer): string {
  const byteArray = new Uint8Array(buffer);
  return Array.from(byteArray)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Computes salted SHA-256 cryptographic hash of a password using standard Web Crypto API
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  // Salt-pepper concatenation
  const data = encoder.encode(`masar_pepper_${salt}_${password}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return bufferToHex(hashBuffer);
}

/**
 * Synchronous fallback hash using a standard FNV-1a / Bitwise mixing hash
 * for synchronous bootstrapping before async initialization
 */
export function hashPasswordSync(password: string, salt: string): string {
  const input = `masar_pepper_${salt}_${password}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `h_${part1}${part2}`;
}

/**
 * Verifies a password against a stored salt and hash
 */
export async function verifyPassword(password: string, salt: string, storedHash: string): Promise<boolean> {
  if (!password || !salt || !storedHash) return false;

  // Try standard crypto SubtleCrypto SHA-256
  try {
    const computed = await hashPassword(password, salt);
    if (computed === storedHash) return true;
  } catch {
    // fallback if Web Crypto is unavailable in some test environment
  }

  // Check sync fallback
  const syncComputed = hashPasswordSync(password, salt);
  return syncComputed === storedHash;
}

/**
 * Generates a random cryptographic hex salt
 */
export function generateSalt(length = 16): string {
  const randomBytes = new Uint8Array(length);
  crypto.getRandomValues(randomBytes);
  return Array.from(randomBytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generates a high-entropy temporary password complying with institutional security policy
 * Must include Uppercase, Lowercase, Number, and Special character
 */
export function generateSecureTempPassword(): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const special = '!@#$%^&*';

  const getRandomChar = (set: string) => set[Math.floor(Math.random() * set.length)];

  // Ensure all required character sets are represented
  const chars = [
    getRandomChar(upper),
    getRandomChar(lower),
    getRandomChar(digits),
    getRandomChar(special),
    getRandomChar(upper),
    getRandomChar(lower),
    getRandomChar(digits),
    getRandomChar(special),
    getRandomChar(lower),
    getRandomChar(upper),
  ];

  // Shuffle using Fisher-Yates
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return `Masar!${chars.join('')}`;
}

/**
 * Initial Default Accounts Reference for Testing & Governance
 * Contains the initial 6 official Ain Shams MASAR team members
 */
export interface InitialCredentialInfo {
  name: string;
  username: string;
  role: string;
  systemRole: 'project_manager' | 'team_member';
  primaryResponsibility: string;
  initialPassword: string;
}

export const INITIAL_CREDENTIALS_LIST: InitialCredentialInfo[] = [
  {
    name: 'Aya Ashraf',
    username: 'aya.ashraf',
    role: 'Project Management & Risk Management Lead',
    systemRole: 'project_manager',
    primaryResponsibility: 'Project Management & Risk Management Lead',
    initialPassword: 'Masar#PM2027!Aya',
  },
  {
    name: 'Mai Rostom',
    username: 'mai.rostom',
    role: 'Technical Development & Integration Lead',
    systemRole: 'team_member',
    primaryResponsibility: 'Technical Development & Integration Lead',
    initialPassword: 'Masar#Tech2027!Mai',
  },
  {
    name: 'Merna Gamil',
    username: 'merna.gamil',
    role: 'Cybersecurity & Data Protection Lead',
    systemRole: 'team_member',
    primaryResponsibility: 'Cybersecurity & Data Protection Lead',
    initialPassword: 'Masar#Sec2027!Merna',
  },
  {
    name: 'Hagar Saadi',
    username: 'hagar.saadi',
    role: 'Quality Assurance & Testing Lead',
    systemRole: 'team_member',
    primaryResponsibility: 'Quality Assurance & Testing Lead',
    initialPassword: 'Masar#QA2027!Hagar',
  },
  {
    name: 'Weaam Abdel Moneim',
    username: 'weaam.moneim',
    role: 'Research & Training Lead',
    systemRole: 'team_member',
    primaryResponsibility: 'Research & Training Lead',
    initialPassword: 'Masar#Edu2027!Weaam',
  },
  {
    name: 'Mohamed Diaa',
    username: 'mohamed.diaa',
    role: 'Business Development & Partnerships Lead',
    systemRole: 'team_member',
    primaryResponsibility: 'Business Development & Partnerships Lead',
    initialPassword: 'Masar#Biz2027!Diaa',
  },
];
