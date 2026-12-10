const asyncHandler = (handler) => {
  if (typeof handler !== "function") {
    throw new TypeError(
      "asyncHandler requires a function"
    );
  }

  return (req, res, next) => {
    return Promise.resolve()
      .then(() => handler(req, res, next))
      .catch(next);
  };
};

export default asyncHandler;
