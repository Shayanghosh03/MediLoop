const { MongoClient } = require('mongodb');
const config = require('./index');

let database = null;
let databasePromise = null;

async function getDatabase() {
  if (database) {
    return database;
  }

  if (!databasePromise) {
    const client = new MongoClient(config.mongodb.uri);
    databasePromise = client.connect()
      .then((connectedClient) => {
        database = connectedClient.db(config.mongodb.dbName);
        console.log(`✓ Connected to MongoDB database: ${config.mongodb.dbName}`);
        return database;
      })
      .catch((error) => {
        databasePromise = null;
        console.error('✗ MongoDB connection failed:', error.message);
        throw error;
      });
  }

  return databasePromise;
}

async function closeDatabase() {
  if (database) {
    const client = database.client;
    await client.close();
    database = null;
    databasePromise = null;
    console.log('✓ MongoDB connection closed');
  }
}

module.exports = {
  getDatabase,
  closeDatabase
};
