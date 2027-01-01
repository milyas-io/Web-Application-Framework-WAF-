// ==========================================
// IMPORT MONGOOSE
// ==========================================

const mongoose = require('mongoose');


// ==========================================
// DATABASE CONNECTION FUNCTION
// ==========================================

async function connectDatabases() {

    // Local MongoDB Connection
    const localUri = process.env.LOCAL_MONGODB_URI ||
        'mongodb://127.0.0.1:27017/GroceryItems';

    const local = await mongoose.createConnection(
        localUri,
        { serverSelectionTimeoutMS: 8000 }
    ).asPromise();

    console.log('Connected to local MongoDB:', local.name);


    // Remote MongoDB Connection
    let remote = null;

    if (
        process.env.REMOTE_MONGODB_URI &&
        !process.env.REMOTE_MONGODB_URI.includes('YOUR_USERNAME')
    ) {

        remote = await mongoose.createConnection(
            process.env.REMOTE_MONGODB_URI,
            { serverSelectionTimeoutMS: 10000 }
        ).asPromise();

        console.log('Connected to remote MongoDB:', remote.name);

    } else {

        console.log('Remote MongoDB is not configured. Local database will be used.');

    }


    // Return Database Connections
    return { local, remote };

}


// ==========================================
// EXPORT DATABASE CONNECTION FUNCTION
// ==========================================

module.exports = connectDatabases;