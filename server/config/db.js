const dns = require('dns');
// Set public DNS servers to resolve MongoDB SRV DNS lookup issues (querySrv ECONNREFUSED)
dns.setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');


let isMockMode = false;

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.warn('\x1b[33m%s\x1b[0m', '⚠️ No MONGODB_URI found in environment. Switching to Mock Database Mode.');
    isMockMode = true;
    return { isMockMode: true };
  }

  try {
    // Attempt connecting with a 2.5-second timeout to avoid long hangs in local dev
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log('\x1b[32m%s\x1b[0m', '✅ MongoDB Connected Successfully.');
    return { isMockMode: false };
  } catch (err) {
    console.warn('\x1b[33m%s\x1b[0m', '⚠️ Failed to connect to MongoDB. Switching to Mock Database Mode.');
    console.warn('\x1b[30m%s\x1b[0m', `Details: ${err.message}`);
    isMockMode = true;
    return { isMockMode: true };
  }
};

const getDbMode = () => isMockMode;

module.exports = { connectDB, getDbMode };
