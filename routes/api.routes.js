const express = require('express');
const eventsController = require('../controllers/events.controller');
const { validate } = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { listQuerySchema } = require('../schemas/events.schema');

const router = express.Router();

router.get('/events', validate(listQuerySchema, 'query'), eventsController.apiIndex);
router.get('/events/:id', loadItem, eventsController.apiShow);

module.exports = router;
