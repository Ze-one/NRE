const fs = require('fs');
const path = require('path');
const migrationsDir = path.join(__dirname, '../../database/migrations');
console.log('No DB engine configured for migrations in this demo. Place SQL files in database/migrations.');
process.exit(0);
