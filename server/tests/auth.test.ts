import { describe, it } from 'node:test';
import assert from 'node:assert';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { registerSchema, loginSchema } from '../src/validations/auth.validation';

describe('Auth System Tests', () => {
  it('should hash passwords with bcrypt correctly and verify match', async () => {
    const rawPassword = 'SecurePassword@2026';
    const hash = await bcrypt.hash(rawPassword, 12);

    assert.ok(hash.startsWith('$2a$') || hash.startsWith('$2b$'));
    assert.strictEqual(await bcrypt.compare(rawPassword, hash), true);
    assert.strictEqual(await bcrypt.compare('WrongPassword', hash), false);
  });

  it('should sign and verify JWT access tokens with correct payload', () => {
    const secret = 'super-test-jwt-secret-key-32chars!';
    const userPayload = { id: 'usr_123', email: 'customer@shop.com', role: 'CUSTOMER' };

    const token = jwt.sign(userPayload, secret, { expiresIn: '15m' });
    assert.ok(typeof token === 'string' && token.split('.').length === 3);

    const decoded = jwt.verify(token, secret) as typeof userPayload;
    assert.strictEqual(decoded.id, 'usr_123');
    assert.strictEqual(decoded.email, 'customer@shop.com');
    assert.strictEqual(decoded.role, 'CUSTOMER');
  });

  it('should validate registration input schemas using Zod', () => {
    const validData = {
      name: 'Priya Sharma',
      email: 'priya@example.com',
      password: 'StrongPassword123!',
      role: 'CUSTOMER',
    };

    const parsed = registerSchema.safeParse(validData);
    assert.strictEqual(parsed.success, true);

    const invalidEmailData = {
      name: 'Priya',
      email: 'not-an-email',
      password: '123',
    };
    const invalidParsed = registerSchema.safeParse(invalidEmailData);
    assert.strictEqual(invalidParsed.success, false);
  });
});
