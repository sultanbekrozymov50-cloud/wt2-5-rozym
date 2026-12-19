function formContext(view) {
    return (req, res, next) => {
        res.locals.form = { view };
        next();
    };
}

module.exports = formContext;
