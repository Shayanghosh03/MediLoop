const express = require('express');
const router = express.Router();
const MedicineController = require('../controllers/MedicineController');
const { validateMedicineMiddleware } = require('../middleware/validators');

/**
 * POST /api/medicines - Create a new medicine donation
 */
router.post('/', validateMedicineMiddleware, MedicineController.create);

/**
 * GET /api/medicines - Get all medicines with search
 */
router.get('/', MedicineController.getAll);

/**
 * GET /api/medicines/:id - Get a single medicine
 */
router.get('/:id', MedicineController.getById);

/**
 * PATCH /api/medicines/:id/status - Update medicine status
 */
router.patch('/:id/status', MedicineController.updateStatus);

/**
 * DELETE /api/medicines/:id - Delete a medicine
 */
router.delete('/:id', MedicineController.delete);

module.exports = router;
