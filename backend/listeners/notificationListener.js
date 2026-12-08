const events = require('../events/parcelEvents');
events.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId} to ${destinationCity}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId} simulated SMS; recipient email ${email}`);
  } catch (error) { console.error('[NOTIFY] error', error.message); }
});
