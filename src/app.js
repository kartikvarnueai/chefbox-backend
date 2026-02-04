import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import routes from './routes/index.js';
import errorHandler from './middlewares/errorHandler.js';
import config from './config/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// =========================
// SECURITY MIDDLEWARES
// =========================

// Helmet for security headers
app.use(helmet({
    contentSecurityPolicy: false, // Disabled for Swagger UI compatibility
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting - 100 requests per 15 minutes per IP
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: process.env.NODE_ENV === 'production' ? 100 : 1000, // Stricter in production
    message: { success: false, message: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);

// CORS Configuration
const corsOptions = {
    // origin: process.env.NODE_ENV === 'production'
    //     ? (process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : false)
    //     : true, // Allow all origins in development (needed for Expo/React Native)
    origin: '*', // Allow ALL origins
    credentials: false, // Required if origin is '*'
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};
app.use(cors(corsOptions));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files from public directory
app.use('/public', express.static(path.join(process.cwd(), 'public')));
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));
app.use('/exports', express.static(path.join(process.cwd(), 'public', 'exports')));

// =========================
// HEALTH CHECK
// =========================
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'UP',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});


// =========================
// SWAGGER DOCS (optional in production)
// =========================
if (process.env.NODE_ENV !== 'production' || process.env.ENABLE_DOCS === 'true') {
    app.get('/', (req, res) => res.redirect('/api-docs'));

    import('swagger-ui-express').then((swaggerUi) => {
        import('yamljs').then((YAML) => {
            try {
                const swaggerDocument = YAML.default.load(path.join(__dirname, 'swagger.yaml'));
                app.use('/api-docs', swaggerUi.default.serve, swaggerUi.default.setup(swaggerDocument));
            } catch (err) {
                console.log('⚠️ Swagger docs not loaded:', err.message);
            }
        });
    });
} else {
    app.get('/', (req, res) => res.json({ status: 'ChefBox API is running' }));
}

// =========================
// API ROUTES
// =========================
app.use(config.app.apiPrefix || '/api', routes);

// =========================
// ERROR HANDLER
// =========================
app.use(errorHandler);

export default app;
