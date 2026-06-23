export const validate =
  ({ body, query, params }) =>
  (req, _res, next) => {
    try {
      if (body) {
        req.validatedBody = body.parse(req.body);
      }

      if (query) {
        req.validatedQuery = query.parse(req.query);
      }

      if (params) {
        req.validatedParams = params.parse(req.params);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
