import dotenv from 'dotenv';
dotenv.config();

export default {
    database: {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'restaurant_db',
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASS || 'postgres',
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
        hostIp: process.env.HOST_IP || 'localhost'
    }
};
