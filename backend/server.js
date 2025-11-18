require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');
const Logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

// Test database connection
async function testDatabaseConnection() {
  try {
    await sequelize.authenticate();
    Logger.info('Database connection has been established successfully.');
  } catch (error) {
    Logger.error('Unable to connect to the database:', error);
    process.exit(1);
  }
}

// Start server
async function startServer() {
  try {
    // Test database connection
    await testDatabaseConnection();

    // Sync database (only in development, use migrations in production)
    if (process.env.NODE_ENV === 'development') {
      Logger.info('Database sync skipped. Use migrations instead.');
      // Uncomment the line below only if you want to sync models (not recommended)
      // await sequelize.sync({ alter: false });
    }

    // Start listening
    const server = app.listen(PORT, () => {
      Logger.info(`Server is running on port ${PORT}`);
      Logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      Logger.info(`API available at: http://localhost:${PORT}`);
      if (process.env.SWAGGER_ENABLED === 'true') {
        Logger.info(`Swagger docs available at: http://localhost:${PORT}/api-docs`);
      }
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal) => {
      Logger.info(`${signal} received. Starting graceful shutdown...`);

      server.close(async () => {
        Logger.info('HTTP server closed.');

        try {
          await sequelize.close();
          Logger.info('Database connection closed.');
          process.exit(0);
        } catch (error) {
          Logger.error('Error during database shutdown:', error);
          process.exit(1);
        }
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        Logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle unhandled rejections
    process.on('unhandledRejection', (reason, promise) => {
      Logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      Logger.error('Uncaught Exception:', error);
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });

  } catch (error) {
    Logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();
