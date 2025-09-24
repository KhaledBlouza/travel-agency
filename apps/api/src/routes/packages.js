// apps/api/src/routes/packages.js
import express from 'express';
import * as searchController from '../controllers/SearchController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import Package from '../models/Package.js';

const router = express.Router();

router.get('/:id', searchController.getPackageDetails);

// Admin routes for package management
router.get('/', requireAuth, requireRole(['admin']), async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = {};
    
    if (status) query.status = status;

    const packages = await Package.find(query)
      .limit(limit)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Package.countDocuments(query);

    res.json({
      packages,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAuth, requireRole(['admin']), async (req, res, next) => {
  try {
    const packageData = req.body;
    const newPackage = await Package.create(packageData);
    
    res.status(201).json({
      message: 'Package créé',
      package: newPackage
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', requireAuth, requireRole(['admin']), async (req, res, next) => {
  try {
    const updatedPackage = await Package.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedPackage) {
      return res.status(404).json({
        message: 'Package non trouvé',
        code: 'PACKAGE_NOT_FOUND'
      });
    }

    res.json({
      message: 'Package mis à jour',
      package: updatedPackage
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAuth, requireRole(['admin']), async (req, res, next) => {
  try {
    const deletedPackage = await Package.findByIdAndUpdate(
      req.params.id,
      { deletedAt: new Date() },
      { new: true }
    );

    if (!deletedPackage) {
      return res.status(404).json({
        message: 'Package non trouvé',
        code: 'PACKAGE_NOT_FOUND'
      });
    }

    res.json({ message: 'Package supprimé' });
  } catch (error) {
    next(error);
  }
});

export default router;