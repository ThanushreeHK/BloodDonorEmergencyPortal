class Donation {
  constructor(data = {}) {
    this.id = data.id || null;
    this.donorId = data.donorId || null;
    this.requestId = data.requestId || null;
    this.bloodGroup = data.bloodGroup || '';
    this.hospital = data.hospital || '';
    this.city = data.city || '';
    this.units = Number(data.units) || 1;
    this.date = data.date || new Date().toISOString();
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  validate() {
    const errors = [];
    if (!this.donorId) errors.push('donorId is required');
    if (!this.bloodGroup) errors.push('bloodGroup is required');
    if (!this.hospital) errors.push('hospital is required');
    if (this.units < 1) errors.push('units must be at least 1');
    return { valid: errors.length === 0, errors };
  }

  toFirestore() {
    return {
      id: this.id, donorId: this.donorId, requestId: this.requestId,
      bloodGroup: this.bloodGroup, hospital: this.hospital,
      city: this.city, units: this.units,
      date: this.date, createdAt: this.createdAt
    };
  }
}

module.exports = Donation;
