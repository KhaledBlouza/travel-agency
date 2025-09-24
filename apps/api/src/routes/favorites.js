// apps/api/src/routes/favorites.js
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import Favorite from '../models/Favorite.js';
import { addFavoriteSchema } from '@travel-agency/config';

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, productType } = req.query;
    const query = { clientId: req.user._id };
    
    if (productType) query.productType = productType;

    const favorites = await Favorite.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await Favorite.countDocuments(query);

    res.json({
      favorites,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const favoriteData = addFavoriteSchema.parse(req.body);
    
    const favorite = await Favorite.create({
      ...favoriteData,
      clientId: req.user._id
    });

    res.status(201).json({
      message: 'Favori ajouté',
      favorite
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Produit déjà en favoris',
        code: 'ALREADY_FAVORITE'
      });
    }
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const favorite = await Favorite.findOneAndDelete({
      _id: req.params.id,
      clientId: req.user._id
    });

    if (!favorite) {
      return res.status(404).json({
        message: 'Favori non trouvé',
        code: 'FAVORITE_NOT_FOUND'
      });
    }

    res.json({ message: 'Favori supprimé' });
  } catch (error) {
    next(error);
  }
});

export default router;