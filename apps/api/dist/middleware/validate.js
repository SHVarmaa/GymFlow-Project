"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
function validate(schema, source = 'body') {
    return (req, res, next) => {
        const data = source === 'body' ? req.body : source === 'query' ? req.query : req.params;
        const result = schema.safeParse(data);
        if (!result.success) {
            res.status(400).json({
                success: false,
                error: 'Validation failed',
                data: result.error.flatten().fieldErrors,
            });
            return;
        }
        if (source === 'body') {
            req.body = result.data;
        }
        else if (source === 'query') {
            req.query = result.data;
        }
        next();
    };
}
//# sourceMappingURL=validate.js.map