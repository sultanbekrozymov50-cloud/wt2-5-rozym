const calculatorService = require('../services/calculator.service');

function page(req, res) {
    const submitted = Object.keys(req.query).length > 0;
    const outcome = submitted ? calculatorService.calculate(req.query) : null;
    res.render('calculator', {
        title: 'Ticket price calculator',
        errors: {},
        formError: null,
        values: req.query,
        outcome
    });
}

function api(req, res) {
    res.json(calculatorService.calculate(req.query));
}

module.exports = { page, api };
