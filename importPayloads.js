const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Message = require('./models/Message');

// MongoDB connection
const mongoURI = "mongodb+srv://Shashithe1:Shashi9071@cluster0.1awyjts.mongodb.net/whatsapp?retryWrites=true&w=majority";

mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => { console.log("MongoDB connected successfully"); processPayloads(); })
  .catch(err => console.error("MongoDB connection error:", err));

async function processPayloads() {
  const folderPath = path.join(__dirname, 'payloads');
  const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.json'));

  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(path.join(folderPath, file), 'utf-8'));

    if (data.type === 'message') {
      // insert new message
      try {
        const msg = new Message({
          sender: data.sender,
          text: data.text,
          timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
          status: data.status || 'sent',
          meta_msg_id: data.meta_msg_id || ''
        });
        await msg.save();
        console.log(`Inserted message: ${data.meta_msg_id}`);
      } catch (err) {
        console.log(`Skipping duplicate: ${data.meta_msg_id}`);
      }
    } else if (data.type === 'status') {
      // update status
      const msg = await Message.findOne({ meta_msg_id: data.meta_msg_id });
      if (msg) {
        msg.status = data.status;
        await msg.save();
        console.log(`Updated status: ${data.meta_msg_id} → ${data.status}`);
      }
    }
  }

  console.log("All payloads processed!");
  mongoose.connection.close();
}
