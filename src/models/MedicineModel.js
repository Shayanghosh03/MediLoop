const { ObjectId } = require('mongodb');
const { getDatabase } = require('../config/database');
const config = require('../config');

class MedicineModel {
  static async getCollection() {
    const db = await getDatabase();
    const collection = db.collection(config.mongodb.collections.medicines);
    
    // Ensure indexes exist
    await collection.createIndex(
      { status: 1, category: 1, location: 1, createdAt: -1 },
      { name: 'medicine_filters_index', background: true }
    ).catch(err => {
      if (err.code !== 85) throw err; // 85 = index already exists
    });

    return collection;
  }

  static async create(medicineData) {
    const collection = await this.getCollection();
    const data = {
      ...medicineData,
      status: 'available',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await collection.insertOne(data);
    return { _id: result.insertedId, ...data };
  }

  static async findAll(query = {}, options = {}) {
    const collection = await this.getCollection();
    const { limit = 24, skip = 0 } = options;

    const medicines = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await collection.countDocuments(query);

    return { medicines, total };
  }

  static async findById(id) {
    if (!ObjectId.isValid(id)) {
      return null;
    }

    const collection = await this.getCollection();
    return await collection.findOne({ _id: new ObjectId(id) });
  }

  static async updateStatus(id, status) {
    if (!ObjectId.isValid(id)) {
      return null;
    }

    const collection = await this.getCollection();
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } },
      { returnDocument: 'after' }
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

  static async search(query, options = {}) {
    return await this.findAll(query, options);
  }
}

module.exports = MedicineModel;
