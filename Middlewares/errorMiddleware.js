const errorMiddleware = (err, req, res, next) => {

    console.log(err)

    let statusCode = err.statusCode || 500

    let message = err.message || "Internal Server Error"

    // Mongoose validation error
    if (err.name === "ValidationError") {
        statusCode = 400
    }

    // Invalid MongoDB ID or data type
    if (err.name === "CastError") {
        statusCode = 400
    }

    return res.status(statusCode).json({

        success: false,
        message: message,
        data: null

    })

}

module.exports = errorMiddleware