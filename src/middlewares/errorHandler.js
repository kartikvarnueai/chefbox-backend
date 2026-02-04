import fs from 'fs';
import path from 'path';

/**
 * Log error details to a local JSON file
 */
const logErrorToFile = (err, req) => {
    try {
        const logDir = path.join(process.cwd(), 'logs');
        const logFile = path.join(logDir, 'System_log.txt');

        // Ensure directory exists (fallback)
        if (!fs.existsSync(logDir)) {
            fs.mkdirSync(logDir, { recursive: true });
        }

        const logEntry = {
            timestamp: new Date().toISOString(),
            apiName: req.originalUrl,
            method: req.method,
            payload: req.body || {},
            query: req.query || {},
            message: err.message || 'Internal Server Error',
            stackTrace: err.stack,
            userId: req.user?.Id || req.user?.id || 'Anonymous'
        };

        // Append log entry as a single line JSON
        fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
    } catch (logErr) {
        console.error('Failed to write to log file:', logErr);
    }
};

export default function errorHandler(err, req, res, next) {
    // Log to console for development
    console.error(err);

    // Log to System_log.txt
    logErrorToFile(err, req);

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
