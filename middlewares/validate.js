const { ValidationError } = require('../lib/errors');

function validate(schema) {
    return function (req, res, next) {
        const errors = {};
        const data = {};
        const body = req.body || {};

        for (const [field, rules] of Object.entries(schema)) {
            let value = body[field];

            if (typeof value === 'string') {
                value = value.trim();
            }

            if (value === undefined || value === null || value === '') {
                if (rules.required === true) {
                    errors[field] = `${field} is required`;
                }
                continue;
            }

            // Проверка типов
            if (rules.type) {
                if (rules.type === 'string' && typeof value !== 'string') {
                    errors[field] = `${field} must be a string`;
                    continue;
                }

                if (rules.type === 'number' || rules.type === 'integer') {
                    if (typeof value !== 'string' && typeof value !== 'number') {
                        errors[field] = `${field} must be a number`;
                        continue;
                    }

                    const numValue = Number(value);
                    if (!Number.isFinite(numValue)) {
                        errors[field] = `${field} must be a valid number`;
                        continue;
                    }

                    if (rules.type === 'integer' && !Number.isInteger(numValue)) {
                        errors[field] = `${field} must be an integer`;
                        continue;
                    }

                    value = numValue;
                }

                if (rules.type === 'enum') {
                    if (!rules.values.includes(value)) {
                        errors[field] = `${field} must be one of: ${rules.values.join(', ')}`;
                        continue;
                    }
                }

                if (rules.type === 'date') {
                    if (typeof value !== 'string') {
                        errors[field] = `${field} must be a date string`;
                        continue;
                    }

                    const date = new Date(value);
                    if (Number.isNaN(date.getTime())) {
                        errors[field] = `${field} must be a valid date`;
                        continue;
                    }

                    if (date.toISOString().slice(0, 10) !== value) {
                        errors[field] = `${field} must be a valid date in YYYY-MM-DD format`;
                        continue;
                    }
                }
            }

            // Проверка диапазонов
            if (rules.min !== undefined || rules.max !== undefined) {
                const comparable = rules.type === 'string' ? value.length : value;

                if (rules.min !== undefined && comparable < rules.min) {
                    errors[field] = `${field} must be at least ${rules.min}${rules.type === 'string' ? ' characters' : ''}`;
                    continue;
                }

                if (rules.max !== undefined && comparable > rules.max) {
                    errors[field] = `${field} must be no more than ${rules.max}${rules.type === 'string' ? ' characters' : ''}`;
                    continue;
                }
            }

            data[field] = value;
        }

        if (Object.keys(errors).length > 0) {
            return next(new ValidationError('Validation failed', errors));
        }

        req.body = data;
        next();
    };
}

module.exports = validate;