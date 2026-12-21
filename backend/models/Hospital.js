class Hospital {
  constructor(data = {}) {
    this.uid = data.uid || null;
    this.name = data.name || '';
    this.email = data.email || '';
    this.city = data.city || '';
    this.phone = data.phone || '';
    this.role = 'hospital';
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  validate() {
    const errors = [];
    if (!this.name || this.name.trim().length < 2) errors.push('name is required (min 2 chars)');
    if (!this.email || !/^\S+@\S+\.\S+$/.test(this.email)) errors.push('valid email required');
    if (!this.city) errors.push('city is required');
    if (!this.phone || this.phone.replace(/\D/g, '').length < 10) errors.push('valid phone required');
    return { valid: errors.length === 0, errors };
  }

  toFirestore() {
    return {
      uid: this.uid, name: this.name, email: this.email,
      city: this.city, phone: this.phone, role: this.role,
      createdAt: this.createdAt
    };
  }
}

module.exports = Hospital;
