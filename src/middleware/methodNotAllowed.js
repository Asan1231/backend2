// Creates a handler for .all() that rejects every method the route does not support.
function methodNotAllowed(...allowedMethods) {
  return (req, res) => {
    res
      .status(405)
      .set('Allow', allowedMethods.join(', '))
      .json({ error: { status: 405, message: `Method ${req.method} not allowed` } });
  };
}

module.exports = methodNotAllowed;
