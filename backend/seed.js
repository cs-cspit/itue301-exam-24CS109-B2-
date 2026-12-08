require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');
async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  for (const hub of [
    { name: 'Anand Central', city: 'Anand', pincode: '388001', isOperational: true },
    { name: 'Ahmedabad Gateway', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Riverside', city: 'Surat', pincode: '395001', isOperational: false }
  ]) await Hub.updateOne({ name: hub.name }, { $setOnInsert: hub }, { upsert: true, runValidators: true });
  console.log('Three hubs seeded (existing hubs preserved)');
  console.log('Tip: promote an agent with db.Customer.updateOne({ email }, { $set: { role: "agent" } })');
  await mongoose.disconnect();
}
seed().catch(error => { console.error(error.message); process.exit(1); });
