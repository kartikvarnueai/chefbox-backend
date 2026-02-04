export default function errorHandler(err, req, res, next) {
    console.error(err); // Log full error on server

    // Handle Multer File Size Limit Error
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
            success: false,
            message: 'File too large. Maximum size allowed is 2MB.'
        });
    }

    const status = err.status || 500;
    const response = {
        success: false,
        message: err.message || 'Internal Server Error'
    };

    // Only show stack trace if NOT in production
    if (process.env.NODE_ENV !== 'production') {
        response.error = err.stack;
    }

    res.status(status).json(response);
}
