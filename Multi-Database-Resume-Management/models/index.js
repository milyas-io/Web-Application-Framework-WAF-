// ==========================================
// IMPORT SCHEMAS
// ==========================================

const productSchema = require('./product');
const resumeSchema = require('./resume');


// ==========================================
// CREATE DATABASE MODELS
// ==========================================

module.exports = function createModels(localConnection, remoteConnection) {

    return {

        // Local Product Model
        Product: localConnection.model(
            'Product',
            productSchema,
            'products'
        ),

        // Resume Model
        Resume: localConnection.model(
            'Resume',
            resumeSchema,
            'resume'
        ),

        // Remote Product Model (Optional)
        RemoteProduct: remoteConnection
            ? remoteConnection.model(
                'Product',
                productSchema,
                'products'
            )
            : null

    };

};