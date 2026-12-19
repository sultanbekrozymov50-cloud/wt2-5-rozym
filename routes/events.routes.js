const express = require('express');
const eventsController = require('../controllers/events.controller');
const { validate } = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const formContext = require('../middlewares/form-context');
const { eventSchema, listQuerySchema } = require('../schemas/events.schema');

const router = express.Router();

router.get('/', validate(listQuerySchema, 'query'), eventsController.index);
router.get('/new', formContext('events/form'), eventsController.newForm);
router.post('/', formContext('events/form'), validate(eventSchema), eventsController.create);
router.get('/:id', loadItem, eventsController.show);
router.get('/:id/edit', loadItem, formContext('events/form'), eventsController.editForm);
router.post('/:id', loadItem, formContext('events/form'), validate(eventSchema), eventsController.update);
router.post('/:id/delete', loadItem, eventsController.remove);

module.exports = router;
