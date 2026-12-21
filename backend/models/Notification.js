class Notification {
  constructor(data = {}) {
    this.id = data.id || null;
    this.userId = data.userId || null;
    this.requestId = data.requestId || null;
    this.title = data.title || '';
    this.message = data.message || '';
    this.read = Boolean(data.read);
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  validate() {
    const errors = [];
    if (!this.userId) errors.push('userId is required');
    if (!this.title) errors.push('title is required');
    return { valid: errors.length === 0, errors };
  }

  markRead() { this.read = true; }

  toFirestore() {
    return {
      id: this.id, userId: this.userId, requestId: this.requestId,
      title: this.title, message: this.message,
      read: this.read, createdAt: this.createdAt
    };
  }
}

module.exports = Notification;
