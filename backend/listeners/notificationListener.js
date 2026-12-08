const events = require('../events/parcelEvents');
events.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId} to ${destinationCity}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId} simulated SMS; recipient email ${email}`);
  } catch (error) { console.error('[NOTIFY] error', error.message); }
});

events.on('password-reset-requested', async ({ email, name, resetToken, resetUrl }) => {
  try {
    console.log(`[MAIL] start ${new Date().toISOString()} password reset mail to ${email}`);
    await new Promise(resolve => setTimeout(resolve, 300));
    console.log(`[MAIL] sent  ${new Date().toISOString()} To: ${email} (${name}) | Token: ${resetToken} | Link: ${resetUrl}`);
  } catch (error) { console.error('[MAIL] error', error.message); }
});
