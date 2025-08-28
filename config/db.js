import mongoose from 'mongoose';


const db = async (uri) => {

  try {
    await mongoose.connect(uri, {
      autoIndex: true,
      serverSelectionTimeoutMS: 10000,
    });

    // Ensure replica set for transactions in dev (if you're using a single node)
    // If you're already in a RS, you can remove this.
    const admin = new mongoose.mongo.Admin(mongoose.connection.db);
    const info = await admin.serverStatus();
    if (!info.repl) {
      console.warn(
        '[MongoDB] Transactions need a replica set. Start Mongo with --replSet or use Atlas.'
      );
    } else {
      console.log('[MongoDB] Connected to replica set:', info.repl.setName);
    }

    console.log('[MongoDB] Connected');
  } catch (err) {
    console.error('[MongoDB] Connection error:', err.message);
    process.exit(1);
  }
}

export default db;