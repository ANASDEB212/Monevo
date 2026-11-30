const mongoose = require('mongoose');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const connectDB = async (retries = 15, delayMs = 3000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI);
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      console.error(`❌ MongoDB connection error (try ${attempt}/${retries}): ${error.message}`);
      if (attempt === retries) process.exit(1);
      await sleep(delayMs);
    }
  }
};

module.exports = connectDB;
