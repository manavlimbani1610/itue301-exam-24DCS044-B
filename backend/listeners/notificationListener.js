const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Simulates an asynchronous SMS notification for newly booked parcels.
 * Catches and logs all errors so listener failures never crash the server.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} | Sending SMS/email for ${trackingId} -> ${destinationCity} (${email || 'N/A'})`
    );
    await delay(2000);
    console.log(
      `[NOTIFY] done ${new Date().toISOString()} | Notification sent for ${trackingId}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} | ${err.message}`);
  }
});
