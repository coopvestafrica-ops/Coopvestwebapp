export class Validator {
  constructor(schema) {
    this.schema = schema;
  }

  validate(data) {
    const errors = {};
    let isValid = true;

    for (const [field, rules] of Object.entries(this.schema)) {
      const value = data[field];
      const fieldErrors = [];

      for (const rule of rules) {
        if (!rule.test(value)) {
          fieldErrors.push(rule.message);
          isValid = false;
        }
      }

      if (fieldErrors.length > 0) {
        errors[field] = fieldErrors;
      }
    }

    return { isValid, errors };
  }
}

// Built-in validation rules
export const rules = {
  required: (message = 'This field is required') => ({
    test: (value) => {
      if (value === null || value === undefined) return false;
      if (typeof value === 'string') return value.trim().length > 0;
      if (Array.isArray(value)) return value.length > 0;
      return true;
    },
    message
  }),

  email: (message = 'Invalid email address') => ({
    test: (value) => {
      if (!value) return true; // Let required rule handle empty values
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(value);
    },
    message
  }),

  minLength: (min, message = `Must be at least ${min} characters`) => ({
    test: (value) => {
      if (!value) return true;
      return String(value).length >= min;
    },
    message
  }),

  maxLength: (max, message = `Must be no more than ${max} characters`) => ({
    test: (value) => {
      if (!value) return true;
      return String(value).length <= max;
    },
    message
  }),

  matches: (pattern, message = 'Invalid format') => ({
    test: (value) => {
      if (!value) return true;
      return pattern.test(value);
    },
    message
  }),

  numeric: (message = 'Must be a number') => ({
    test: (value) => {
      if (!value) return true;
      return !isNaN(parseFloat(value)) && isFinite(value);
    },
    message
  }),

  min: (min, message = `Must be at least ${min}`) => ({
    test: (value) => {
      if (!value) return true;
      return parseFloat(value) >= min;
    },
    message
  }),

  max: (max, message = `Must be no more than ${max}`) => ({
    test: (value) => {
      if (!value) return true;
      return parseFloat(value) <= max;
    },
    message
  }),

  oneOf: (values, message = `Must be one of: ${values.join(', ')}`) => ({
    test: (value) => {
      if (!value) return true;
      return values.includes(value);
    },
    message
  })
};