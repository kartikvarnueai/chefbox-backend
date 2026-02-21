// import dotenv from 'dotenv';
// dotenv.config();

// export default {
//     database: {
//         host: process.env.DB_HOST || 'localhost',
//         port: process.env.DB_PORT || 5432,
//         database: process.env.DB_NAME || 'restaurant_db',
//         username: process.env.DB_USER || 'postgres',
//         password: process.env.DB_PASS || 'postgres',
//         dialect: 'postgres',
//         logging: false
//     },
//     jwt: {
//         secret: process.env.JWT_SECRET || 'DEV_JWT_SECRET_CHANGE_ME',
//         expiresIn: process.env.JWT_EXPIRES_IN || '7d'
//     },
//     app: {
//         port: process.env.PORT || 4000,
//         apiPrefix: process.env.API_PREFIX || '/api',
//         hostIp: process.env.HOST_IP || 'localhost',
//         jsonLimit: process.env.JSON_LIMIT || '10mb'
//     },
//     security: {
//         rateLimit: {
//             windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
//             max: parseInt(process.env.RATE_LIMIT_MAX) || (process.env.NODE_ENV === 'production' ? 100 : 1000),
//             message: process.env.RATE_LIMIT_MESSAGE || 'Too many requests, please try again later.'
//         },
//         cors: {
//             origin: process.env.ENVIRONMENT_NODE_ENV === 'production'
//                 ? (process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : false)
//                 : '*', // Allow all in dev
//             credentials: process.env.CORS_CREDENTIALS === 'true' || false
//         }
//     },
//     razorpay: {
//         keyId: process.env.RZP_KEY_ID || 'rzp_test_placeholder',
//         keySecret: process.env.RZP_KEY_SECRET || 'secret_placeholder'
//     },
//     docs: {
//         enabled: process.env.ENABLE_DOCS === 'true' || process.env.NODE_ENV !== 'production'
//     }
// };




    import dotenv from 'dotenv';
    dotenv.config();

    export default {
        database: {
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 5432,
            database: process.env.DB_NAME || 'restaurant_db',
            username: process.env.DB_USER || 'kartikupadhyay',  // Updated default
            password: process.env.DB_PASS || null,  // Updated default
            dialect: 'postgres',
            logging: false
        },
        jwt: {
            secret: process.env.JWT_SECRET || 'DEV_JWT_SECRET_CHANGE_ME',
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        },
        app: {
            port: process.env.PORT || 4000,
            apiPrefix: process.env.API_PREFIX || '/api',
            hostIp: process.env.HOST_IP || 'localhost',
            jsonLimit: process.env.JSON_LIMIT || '10mb'
        },
        security: {
            rateLimit: {
                windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
                max: parseInt(process.env.RATE_LIMIT_MAX) || (process.env.NODE_ENV === 'production' ? 100 : 1000),
                message: process.env.RATE_LIMIT_MESSAGE || 'Too many requests, please try again later.'
            },
            cors: {
                origin: process.env.ENVIRONMENT_NODE_ENV === 'production'
                    ? (process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : false)
                    : '*', // Allow all in dev
                credentials: process.env.CORS_CREDENTIALS === 'true' || false
            }
        },
        razorpay: {
            keyId: process.env.RZP_KEY_ID || 'rzp_test_placeholder',
            keySecret: process.env.RZP_KEY_SECRET || 'secret_placeholder'
        },
        docs: {
            enabled: process.env.ENABLE_DOCS === 'true' || process.env.NODE_ENV !== 'production'
        }
    };    export const googleOptions = {
        webClientId: process.env.GOOGLE_CLIENT_ID || '221997428186-s9578k5j99hn14mvb7pcbf8el7gr3qh4.apps.googleusercontent.com'
    };
