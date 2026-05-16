const { ObjectId } = require('mongodb');
const { getDatabase } = require('../config/database');
const { hashPassword, verifyPassword } = require('../utils/helpers');
const config = require('../config');

class UserModel {
  static async getCollection() {
    const db = await getDatabase();
    const collection = db.collection(config.mongodb.collections.users);
    
    // Ensure unique index on email
    await collection.createIndex(
      { email: 1 },
      { unique: true, name: 'unique_user_email', background: true }
    ).catch(err => {
      if (err.code !== 85) throw err; // 85 = index already exists
    });

    return collection;
  }

  static async create(userData) {
    const collection = await this.getCollection();
    const now = new Date();
    
    const data = {
      ...userData,
      authProvider: 'local',
      createdAt: now,
      updatedAt: now
    };

    try {
      const result = await collection.insertOne(data);
      return { _id: result.insertedId, ...data };
    } catch (error) {
      if (error.code === 11000) {
        // Duplicate key error
        throw new Error('An account with this email already exists');
      }
      throw error;
    }
  }

  static async findByEmail(email) {
    const collection = await this.getCollection();
    return await collection.findOne({ email });
  }

  static async findById(id) {
    if (!ObjectId.isValid(id)) {
      return null;
    }

    const collection = await this.getCollection();
    return await collection.findOne({ _id: new ObjectId(id) });
  }

  static async findAll(options = {}) {
    const collection = await this.getCollection();
    const { limit = 24, skip = 0 } = options;

    const users = await collection
      .find({})
      .skip(skip)
      .limit(limit)
      .project({ passwordHash: 0 })
      .toArray();

    const total = await collection.countDocuments({});
    return { users, total };
  }

  static async update(id, data) {
    if (!ObjectId.isValid(id)) {
      return null;
    }

    const collection = await this.getCollection();
    const updateData = {
      ...data,
      updatedAt: new Date()
    };

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: 'after', projection: { passwordHash: 0 } }
    );

    return result.value;
  }

  static async delete(id) {
    if (!ObjectId.isValid(id)) {
      return false;
    }

    const collection = await this.getCollection();
    const result = await collection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  }

  static async verifyCredentials(email, password) {
    const user = await this.findByEmail(email);
    if (!user) {
      return null;
    }

    const passwordMatch = await verifyPassword(password, user.passwordHash);
    if (!passwordMatch) {
      return null;
    }

    // Return user without password hash
    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

module.exports = UserModel;
