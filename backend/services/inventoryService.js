/**
 * Inventory service -- stock rules + prevent negative stock
 */
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const LOW_STOCK_THRESHOLD = 5;

function validateStock(stock) {
  const errors = [];
  if (!stock || typeof stock !== 'object') return { valid: false, errors: ['Stock object required'] };
  for (const bg of BLOOD_GROUPS) {
    const val = stock[bg];
    if (val === undefined) continue;
    if (typeof val !== 'number' || val < 0 || !Number.isInteger(val)) {
      errors.push(`${bg}: must be a non-negative integer (got ${val})`);
    }
  }
  return { valid: errors.length === 0, errors };
}

function applyStockDelta(current, delta) {
  const newValue = current + delta;
  if (newValue < 0) {
    return { allowed: false, newValue: current, reason: `Cannot go below 0 (current: ${current}, delta: ${delta})` };
  }
  return { allowed: true, newValue };
}

function getLowStockGroups(inventory) {
  return BLOOD_GROUPS.filter(bg => (inventory?.[bg] || 0) < LOW_STOCK_THRESHOLD);
}

function getTotalUnits(inventory) {
  return BLOOD_GROUPS.reduce((sum, bg) => sum + (Number(inventory?.[bg]) || 0), 0);
}

module.exports = {
  BLOOD_GROUPS, LOW_STOCK_THRESHOLD,
  validateStock, applyStockDelta, getLowStockGroups, getTotalUnits
};
