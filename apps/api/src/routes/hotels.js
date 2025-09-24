// apps/api/src/routes/hotels.js
import express from 'express';
import * as searchController from '../controllers/SearchController.js';

const router = express.Router();

router.get('/:id', searchController.getHotelDetails);

export default router;