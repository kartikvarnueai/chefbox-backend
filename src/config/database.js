import { Sequelize } from 'sequelize';
import config from './config.js';

const db = config.database;

// Sequelize options
const options = {
    host: db.host,
    port: db.port,
    dialect: db.dialect,
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
        max: 25,
        min: 0,
        acquire: 30000,
        idle: 10000
    },
    define: {
        timestamps: false // we use our custom Created/Modified fields
    }
};

// SSL configuration for production (Supabase, Railway, etc.)
if (process.env.NODE_ENV === 'production') {
    options.dialectOptions = {
        ssl: {
            require: true,
            rejectUnauthorized: false // Required for most managed PostgreSQL providers
        }
    };
}

const sequelize = new Sequelize(db.database, db.username, db.password, options);

export default sequelize;
