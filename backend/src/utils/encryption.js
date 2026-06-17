const crypto = require('crypto');

// Key must be 32 bytes (256-bit). Load from env as hex string.
const getKey = () => {
  const key = process.env.AES_ENCRYPTION_KEY;
  if (!key) throw new Error('AES_ENCRYPTION_KEY is not set in environment variables');
  return Buffer.from(key, 'hex');
};

/**
 * Encrypt plaintext with AES-256-GCM.
 * Returns a string: iv:authTag:ciphertext (all hex-encoded)
 */
const encrypt = (text) => {
  const iv = crypto.randomBytes(16);
  const key = getKey();
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(String(text), 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
};

/**
 * Decrypt a string previously encrypted with encrypt().
 */
const decrypt = (encryptedString) => {
  const [ivHex, authTagHex, encryptedHex] = encryptedString.split(':');
  if (!ivHex || !authTagHex || !encryptedHex) throw new Error('Invalid encrypted string format');

  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const encrypted = Buffer.from(encryptedHex, 'hex');
  const key = getKey();

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString('utf8');
};

module.exports = { encrypt, decrypt };
