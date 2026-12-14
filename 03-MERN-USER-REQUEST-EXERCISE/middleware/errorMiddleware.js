const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";

  const response = {
    success: false,
    message
  };

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    response.message = message;
    response.errors = Object.values(err.errors).map(
      (item) => item.message
    );
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
    response.message = message;
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid user id";
    response.message = message;
  } else if (statusCode === 500) {
    message = "Internal server error";
    response.message = message;
  }

  res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
