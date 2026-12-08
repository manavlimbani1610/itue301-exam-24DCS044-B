const EventEmitter = require('events');

/**
 * Custom EventEmitter for SwiftParcel domain events.
 */
class ParcelEmitter extends EventEmitter {}

// Export a single shared instance across the application
module.exports = new ParcelEmitter();
