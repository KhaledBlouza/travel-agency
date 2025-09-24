// apps/api/src/routes/search.js
import express from 'express';
import * as searchController from '../controllers/SearchController.js';

const router = express.Router();

router.get('/hotels', searchController.searchHotels);
router.get('/cars', searchController.searchCars);
router.get('/flights', searchController.searchFlights);
router.get('/packages', searchController.searchPackages);

export default router;