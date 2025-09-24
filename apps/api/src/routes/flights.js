// apps/api/src/routes/flights.js
import express from 'express';
import * as searchController from '../controllers/SearchController.js';

const router = express.Router();

router.get('/:id', searchController.getFlightDetails);

export default router;
