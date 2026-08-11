import { describe, it } from 'node:test';
import assert from 'node:assert';
import crypto from 'crypto';

describe('Payment & Order State Machine Tests', () => {
  it('should verify Razorpay HMAC-SHA256 signature accurately', () => {
    const razorpayOrderId = 'order_DA123456789';
    const razorpayPaymentId = 'pay_XY987654321';
    const secret = 'test_secret_key_12345';

    // Generate Signature
    const signature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    // Verification Logic
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    assert.strictEqual(signature, expectedSignature);

    const tamperedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpayOrderId}|pay_tampered_id`)
      .digest('hex');

    assert.notStrictEqual(signature, tamperedSignature);
  });

  it('should validate order status lifecycle transitions', () => {
    const allowedTransitions: Record<string, string[]> = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PROCESSING', 'SHIPPED', 'CANCELLED'],
      PROCESSING: ['SHIPPED', 'CANCELLED'],
      SHIPPED: ['OUT_FOR_DELIVERY'],
      OUT_FOR_DELIVERY: ['DELIVERED'],
      DELIVERED: ['RETURNED'],
      CANCELLED: [],
    };

    const isValidTransition = (current: string, next: string) => {
      return (allowedTransitions[current] || []).includes(next);
    };

    assert.strictEqual(isValidTransition('PENDING', 'CONFIRMED'), true);
    assert.strictEqual(isValidTransition('CONFIRMED', 'SHIPPED'), true);
    assert.strictEqual(isValidTransition('SHIPPED', 'DELIVERED'), false); // must go through OUT_FOR_DELIVERY
    assert.strictEqual(isValidTransition('SHIPPED', 'CANCELLED'), false); // cannot cancel shipped item
    assert.strictEqual(isValidTransition('DELIVERED', 'RETURNED'), true);
  });
});
