/**
 * Unit tests for AES-256-GCM encryption utility
 */

// Set up a valid 32-byte test key
process.env.AES_ENCRYPTION_KEY = 'a'.repeat(64); // 64 hex chars = 32 bytes

const { encrypt, decrypt } = require('../../utils/encryption');

describe('Encryption utility', () => {
  it('encrypts and decrypts a string correctly', () => {
    const original = 'sensitive financial data';
    const encrypted = encrypt(original);
    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(original);
  });

  it('produces different ciphertext each time (IV randomness)', () => {
    const text = 'same plaintext';
    const enc1 = encrypt(text);
    const enc2 = encrypt(text);
    expect(enc1).not.toBe(enc2);
  });

  it('encrypted string has iv:authTag:ciphertext format', () => {
    const encrypted = encrypt('test');
    const parts = encrypted.split(':');
    expect(parts).toHaveLength(3);
    expect(parts[0]).toHaveLength(32); // 16 bytes as hex
  });

  it('throws on tampered ciphertext', () => {
    const encrypted = encrypt('test value');
    const tampered = encrypted.replace(/.$/, 'X'); // flip last char
    expect(() => decrypt(tampered)).toThrow();
  });

  it('handles special characters', () => {
    const text = 'LKR 85,000.00 — ශ්‍රී ලංකා';
    expect(decrypt(encrypt(text))).toBe(text);
  });
});
