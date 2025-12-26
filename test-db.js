const { dbAll } = require('./src/config/database');

dbAll("SELECT name FROM sqlite_master WHERE type='table'")
    .then(tables => {
        console.log('Tables in database:', tables);
        process.exit(0);
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });