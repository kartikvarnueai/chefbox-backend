import app from './app.js';
import models from './models/index.js';
import config from './config/config.js';
// Force restart to pick up DB changes
const port = config.app.port || 4000;

async function start() {
    const startTime = Date.now();

    try {
        // Ensure DB connection
        await models.sequelize.authenticate();
        console.log('Database connected');
        // Set SKIP_SYNC=true in your .env to skip
        if (process.env.SKIP_SYNC === 'true') {
            console.log('Skipping model sync (SKIP_SYNC=true)');
        } else {
            console.log('Syncing models...');
            // Log schemas being used
            const modelsWithSchemas = Object.values(models.sequelize.models).map(m => `${m.name} (${m.options.schema || 'default'})`);
            console.log('Models and Schemas:', modelsWithSchemas.join(', '));

            await models.sequelize.sync({ alter: false });
            console.log('Models synced');
        }

        app.listen(port, '0.0.0.0', () => {
            const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
            console.log(`Server running on http://${config.app.hostIp}:${port} (${totalTime}s)`);
        });
    } catch (err) {
        console.error('Failed to start server', err);
        process.exit(1);
    }
}

start();
