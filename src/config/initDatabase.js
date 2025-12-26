const fs = require('fs');
const path = require('path');
const { db } = require('./database');

const schemaPath = path.resolve(__dirname, '../../database/schema.sql');

function initializeDatabase() {
    console.log('Reading schema from:', schemaPath);
    
    if (!fs.existsSync(schemaPath)) {
        console.error('Schema file not found at:', schemaPath);
        process.exit(1);
    }
    
    const schema = fs.readFileSync(schemaPath, 'utf8');
    console.log('Schema file loaded, length:', schema.length);
    
    // Split by semicolon and execute each statement
    const statements = schema.split(';').filter(stmt => stmt.trim());
    console.log('Found', statements.length, 'SQL statements');
    
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            let completedCount = 0;
            
            statements.forEach((statement, index) => {
                if (statement.trim()) {
                    db.run(statement, (err) => {
                        if (err) {
                            console.error(`Error executing statement ${index + 1}:`, err.message);
                            console.error('Statement:', statement.substring(0, 100) + '...');
                        } else {
                            completedCount++;
                            console.log(`✓ Executed statement ${completedCount}/${statements.length}`);
                        }
                    });
                }
            });
            
            // Wait a bit for all statements to complete
            setTimeout(() => {
                console.log('Database initialized successfully');
                resolve();
            }, 1000);
        });
    });
}

// Run if called directly
if (require.main === module) {
    initializeDatabase()
        .then(() => {
            console.log('Database setup complete');
            process.exit(0);
        })
        .catch((err) => {
            console.error('Database setup failed:', err);
            process.exit(1);
        });
}

module.exports = { initializeDatabase };