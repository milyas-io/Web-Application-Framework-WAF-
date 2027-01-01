// ==========================================
// IMPORT MONGOOSE
// ==========================================

const mongoose = require('mongoose');


// ==========================================
// RESUME SCHEMA
// ==========================================

const resumeSchema = new mongoose.Schema({

    fullName: {
        type: String,
        required: true,
        trim: true
    },

    image: {
        type: String,
        default: ''
    },

    contactNumber: {
        type: String,
        trim: true,
        default: ''
    },

    email: {
        type: String,
        trim: true,
        lowercase: true,
        default: ''
    },

    address: {
        type: String,
        default: ''
    },

    dateOfBirth: {
        type: Date
    },

    website: {
        type: String,
        default: ''
    },

    summary: {
        type: String,
        default: ''
    },

    researchStatement: {
        type: String,
        default: ''
    },

    qualifications: [
        {
            degree: String,
            institution: String,
            year: String,
            grade: String
        }
    ],

    certifications: [
        {
            name: String,
            issuer: String,
            year: String
        }
    ],

    experience: [
        {
            position: String,
            organization: String,
            startDate: String,
            endDate: String,
            description: String
        }
    ],

    skills: [
        { type: String }
    ],

    languages: [
        { type: String }
    ],

    hobbies: [
        { type: String }
    ],

    projects: [
        {
            name: String,
            description: String,
            link: String
        }
    ],

    documents: [
        { type: String }
    ]

}, {
    timestamps: true
});


// ==========================================
// EXPORT RESUME SCHEMA
// ==========================================

module.exports = resumeSchema;