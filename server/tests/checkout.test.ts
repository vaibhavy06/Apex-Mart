import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('Checkout & Pricing Engine Tests', () => {
  it('should enforce free delivery threshold above ₹499', () => {
    const calculateShipping = (subtotal: number, speed: 'STANDARD' | 'EXPRESS') => {
      if (speed === 'EXPRESS') return 99;
      return subtotal >= 499 ? 0 : 40;
    };

    assert.strictEqual(calculateShipping(350, 'STANDARD'), 40);
    assert.strictEqual(calculateShipping(499, 'STANDARD'), 0);
    assert.strictEqual(calculateShipping(12999, 'STANDARD'), 0);
    assert.strictEqual(calculateShipping(12999, 'EXPRESS'), 99);
  });

  it('should compute coupon discounts with max caps correctly', () => {
    const applyCoupon = (
      subtotal: number,
      coupon: { type: 'PERCENTAGE' | 'FIXED'; value: number; maxDiscount?: number }
    ) => {
      if (coupon.type === 'FIXED') {
        return Math.min(coupon.value, subtotal);
      }
      const rawDiscount = (subtotal * coupon.value) / 100;
      return coupon.maxDiscount ? Math.min(rawDiscount, coupon.maxDiscount) : rawDiscount;
    };

    // 15% off with ₹1500 max cap
    const coupon15 = { type: 'PERCENTAGE' as const, value: 15, maxDiscount: 1500 };
    assert.strictEqual(applyCoupon(5000, coupon15), 750);
    assert.strictEqual(applyCoupon(20000, coupon15), 1500); // capped at 1500

    // ₹500 flat off
    const flat500 = { type: 'FIXED' as const, value: 500 };
    assert.strictEqual(applyCoupon(2499, flat500), 500);
  });

  it('should calculate 5% GST tax and total breakdown precisely', () => {
    const subtotal = 10000;
    const discount = 1500;
    const shippingFee = 99;

    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = Math.round(taxableAmount * 0.05); // 5% GST on 8500 = 425
    const totalAmount = taxableAmount + shippingFee + tax;

    assert.strictEqual(taxableAmount, 8500);
    assert.strictEqual(tax, 425);
    assert.strictEqual(totalAmount, 9024); // 8500 + 99 + 425
  });
});
