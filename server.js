const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const messageRoutes = require('./routes/messages'); // your messages router

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/messages', messageRoutes);

// MongoDB Atlas connection
const mongoURI = "mongodb+srv://Shashithe1:Shashi9071@cluster0.1awyjts.mongodb.net/whatsappDB?retryWrites=true&w=majority";

mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("MongoDB connected successfully");

    // Start the server AFTER DB connection
    const PORT = 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => console.error("MongoDB connection error:", err));
