import { validationResult } from 'express-validator';

export default (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((e) => ({ field: e.path, msg: e.msg }));
  res.status(422).json({ message: errors[0].msg, errors });
};
