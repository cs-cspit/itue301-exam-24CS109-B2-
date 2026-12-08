require('dotenv').config();
const mongoose = require('mongoose');
require('./listeners/notificationListener');
const app = require('./app');
async function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env');
  await mongoose.connect(process.env.MONGO_URI);
  app.listen(process.env.PORT || 5000, () => console.log(`SwiftParcel API listening on ${process.env.PORT || 5000}`));
}
start().catch(error => { console.error(error.message); process.exit(1); });
