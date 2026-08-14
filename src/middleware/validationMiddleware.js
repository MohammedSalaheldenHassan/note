import z from 'zod';

const validate = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    return next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: err.errors });
    }
    console.log(err);
    return res.status(400).json({ success: false, message: 'Invalid request body' });
  }
};

export default validate;
