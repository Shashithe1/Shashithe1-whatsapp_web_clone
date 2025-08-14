console.log("=== Starting payload processing script ===");

const fs = require('fs');
const mongoose = require('mongoose');
const Message = require('./models/Message');
require('dotenv').config();

console.log("MONGO_URI from .env:", process.env.MONGO_URI);
console.log("PORT from .env:", process.env.PORT);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected for payload processing'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Make sure payloads folder exists
if (!fs.existsSync('./payloads')) {
  console.error("❌ No 'payloads' folder found in backend/");
  process.exit(1);
}

const files = fs.readdirSync('./payloads');
console.log(`📂 Found ${files.length} payload files:`, files);

files.forEach(file => {
  console.log(`➡ Processing file: ${file}`);
  const filePath = `./payloads/${file}`;
  const raw = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(raw);

  // Extract messages
  const messages = data?.metaData?.entry?.[0]?.changes?.[0]?.value?.messages || [];
  if (messages.length > 0) {
    console.log(`   📩 Inserting ${messages.length} messages`);
    messages.forEach(async msg => {
      await Message.create({
        wa_id: msg.from,
        name: data?.metaData?.entry?.[0]?.changes?.[0]?.value?.contacts?.[0]?.profile?.name || 'Unknown',
        text: msg.text?.body || '',
        timestamp: new Date(msg.timestamp * 1000),
        status: 'sent',
        meta_msg_id: msg.id
      });
    });
  }

  // Extract statuses
  const statuses = data?.metaData?.entry?.[0]?.changes?.[0]?.value?.statuses || [];
  if (statuses.length > 0) {
    console.log(`   🔄 Updating ${statuses.length} statuses`);
    statuses.forEach(async st => {
      await Message.findOneAndUpdate(
        { meta_msg_id: st.id },
        { status: st.status }
      );
    });
  }
});

Message.countDocuments().then(count => {
  console.log(`✅ Payload processing complete. Total messages in DB: ${count}`);
  setTimeout(() => process.exit(), 2000);
});
