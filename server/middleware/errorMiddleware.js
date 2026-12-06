const errorMiddleware = (err, req, res, next) => {
    const statusCode =
        err.statusCode ||
        (res.statusCode !== 200 ? res.statusCode : 500);

    console.error("API Error:", err.message);

    return res.status(statusCode).json({
        success: false,
        message:
            statusCode === 500
                ? "Internal Server Error"
                : err.message || "Request failed"
    });
};

export default errorMiddleware;