
// ↓ ページで試すために足した行（samples/shipping.ts には無い）
console.log(shippingFee(1000), shippingFee(5000)); // shipping.test.ts が確かめている2つ
console.log(shippingFee(3000, { member: true }), shippingFee(2999, { member: true }));
console.log(shippingFee(5000, { island: true }), shippingFee(1000, { island: true }));
try {
  shippingFee(-1);
} catch (err) {
  console.log(err instanceof RangeError, err instanceof Error ? err.message : err);
}
