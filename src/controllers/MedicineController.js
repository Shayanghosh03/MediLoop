const MedicineModel = require('../models/MedicineModel');
const { buildSearchQuery, parsePagination, isValidObjectId } = require('../utils/helpers');

class MedicineController {
  /**
   * Create a new medicine donation
   */
  static async create(req, res, next) {
    try {
      const medicineData = req.medicineData; // Set by validator middleware
      
      const medicine = await MedicineModel.create(medicineData);
      
      return res.status(201).json({
        success: true,
        message: 'Medicine donation saved successfully',
        data: medicine
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all medicines with search and pagination
   */
  static async getAll(req, res, next) {
    try {
      const query = buildSearchQuery(req.query || {});
      const { limit, skip } = parsePagination(req.query);

      const { medicines, total } = await MedicineModel.search(query, { limit, skip });

      return res.json({
        success: true,
        count: medicines.length,
        total,
        data: medicines,
        meta: {
          limit,
          skip,
          hasMore: skip + limit < total
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get a single medicine by ID
   */
  static async getById(req, res, next) {
    try {
      const { id } = req.params;

      if (!isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid medicine ID format'
        });
      }

      const medicine = await MedicineModel.findById(id);

      if (!medicine) {
        return res.status(404).json({
          success: false,
          message: 'Medicine not found'
        });
      }

      return res.json({
        success: true,
        data: medicine
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update medicine status
   */
  static async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const validStatuses = ['available', 'reserved', 'delivered', 'expired'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status. Must be: available, reserved, delivered, or expired'
        });
      }

      if (!isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid medicine ID format'
        });
      }

      const medicine = await MedicineModel.updateStatus(id, status);

      if (!medicine) {
        return res.status(404).json({
          success: false,
          message: 'Medicine not found'
        });
      }

      return res.json({
        success: true,
        message: 'Medicine status updated successfully',
        data: medicine
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a medicine
   */
  static async delete(req, res, next) {
    try {
      const { id } = req.params;

      if (!isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid medicine ID format'
        });
      }

      const deleted = await MedicineModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Medicine not found'
        });
      }

      return res.json({
        success: true,
        message: 'Medicine deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = MedicineController;
