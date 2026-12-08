const mongoose = require('mongoose');
const dns = require('dns');

// Fix for Node on Windows querySrv ECONNREFUSED with MongoDB Atlas
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (e) {
  // Ignore fallback
}

let isConnected = false;

const connectMongoDB = async () => {
  if (isConnected || mongoose.connection.readyState >= 1) {
    return;
  }

  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('\n❌ MongoDB Configuration Error: MONGO_URI is not set in your .env file.');
    console.error('👉 Please create a .env file in the root or backend/ folder containing:');
    console.error('   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/preploop');
    console.error('   JWT_SECRET=preploop_secret_key_12345\n');
    if (!process.env.VERCEL) {
      process.exit(1);
    }
    return;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    isConnected = conn.connections[0].readyState >= 1;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
  }
};

module.exports = connectMongoDB;