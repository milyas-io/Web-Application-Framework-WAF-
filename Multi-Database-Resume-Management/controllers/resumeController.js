// ==========================================
// IMPORT MODULES
// ==========================================

const path = require('path');
const fs = require('fs/promises');


// ==========================================
// ASYNC ERROR HANDLER
// ==========================================

const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);


// ==========================================
// GET RESUME MODEL
// ==========================================

const model = (req) => req.app.locals.models.Resume;


// ==========================================
// CONVERT VALUES INTO LISTS
// ==========================================

function list(value) {

    if (!value) return [];

    return Array.isArray(value)
        ? value.map(v => String(v).trim()).filter(Boolean)
        : String(value).split(',').map(v => v.trim()).filter(Boolean);

}


// ==========================================
// CONVERT VALUES INTO OBJECT LISTS
// ==========================================

function objectList(value, fields) {

    if (!value) return [];

    if (typeof value === 'string') {
        try {
            value = JSON.parse(value);
        } catch {
            return [];
        }
    }

    const rows = Array.isArray(value) ? value : [value];

    return rows
        .filter(row =>
            row && Object.values(row).some(v => String(v || '').trim())
        )
        .map(row =>
            Object.fromEntries(
                fields.map(field => [
                    field,
                    String(row[field] || '').trim()
                ])
            )
        );

}


// ==========================================
// PREPARE RESUME FORM DATA
// ==========================================

function formData(body) {

    return {

        fullName: body.fullName,
        contactNumber: body.contactNumber,
        email: body.email,
        address: body.address,
        dateOfBirth: body.dateOfBirth || undefined,
        website: body.website,
        summary: body.summary,
        researchStatement: body.researchStatement,

        qualifications: objectList(
            body.qualifications,
            ['degree', 'institution', 'year', 'grade']
        ),

        certifications: objectList(
            body.certifications,
            ['name', 'issuer', 'year']
        ),

        experience: objectList(
            body.experience,
            ['position', 'organization', 'startDate', 'endDate', 'description']
        ),

        projects: objectList(
            body.projects,
            ['name', 'description', 'link']
        ),

        skills: list(body.skills),
        languages: list(body.languages),
        hobbies: list(body.hobbies)

    };

}


// ==========================================
// REMOVE UPLOADED FILE
// ==========================================

async function removeFile(file) {

    if (!file) return;

    await fs.unlink(
        path.join(__dirname, '..', 'public', file.replace(/^\//, ''))
    ).catch(() => {});

}


// ==========================================
// GET ALL RESUMES
// ==========================================

exports.getAll = asyncHandler(async (req, res) => {

    const resumes = await model(req)
        .find()
        .sort({ createdAt: -1 });

    res.render('home', {
        title: 'CV Manager',
        resumes
    });

});


// ==========================================
// DISPLAY NEW RESUME FORM
// ==========================================

exports.showNewForm = (req, res) => {

    res.render('newCV', {
        title: 'Add new CV',
        resume: null,
        action: '/resumes'
    });

};


// ==========================================
// CREATE NEW RESUME
// ==========================================

exports.create = asyncHandler(async (req, res) => {

    const data = formData(req.body);

    if (!data.fullName || !data.fullName.trim()) {
        return res.status(400).render('error', {
            title: 'Invalid form',
            message: 'Full name is required.'
        });
    }

    data.image = req.files?.image?.[0]
        ? `/uploads/${req.files.image[0].filename}`
        : '';

    data.documents = (req.files?.documents || [])
        .map(file => `/uploads/${file.filename}`);

    await model(req).create(data);

    res.redirect('/resumes');

});


// ==========================================
// GET SINGLE RESUME
// ==========================================

exports.getOne = asyncHandler(async (req, res) => {

    const resume = await model(req).findById(req.params.id);

    if (!resume) {
        return res.status(404).render('error', {
            title: 'CV not found',
            message: 'This CV record does not exist.'
        });
    }

    res.render('details', {
        title: resume.fullName,
        resume
    });

});


// ==========================================
// DISPLAY EDIT RESUME FORM
// ==========================================

exports.showEditForm = asyncHandler(async (req, res) => {

    const resume = await model(req).findById(req.params.id);

    if (!resume) {
        return res.status(404).render('error', {
            title: 'CV not found',
            message: 'This CV record does not exist.'
        });
    }

    res.render('edit', {
        title: 'Edit CV',
        resume,
        action: `/resumes/${resume._id}?_method=PATCH`
    });

});


// ==========================================
// UPDATE RESUME
// ==========================================

exports.update = asyncHandler(async (req, res) => {

    const Resume = model(req);
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
        return res.status(404).render('error', {
            title: 'CV not found',
            message: 'This CV record does not exist.'
        });
    }

    const data = formData(req.body);

    if (!data.fullName || !data.fullName.trim()) {
        return res.status(400).render('error', {
            title: 'Invalid form',
            message: 'Full name is required.'
        });
    }

    if (req.files?.image?.[0]) {

        await removeFile(resume.image);

        data.image = `/uploads/${req.files.image[0].filename}`;

    } else {

        data.image = resume.image;

    }

    const newDocs = (req.files?.documents || [])
        .map(file => `/uploads/${file.filename}`);

    data.documents = [...resume.documents, ...newDocs];

    await Resume.findByIdAndUpdate(
        req.params.id,
        data,
        { runValidators: true }
    );

    res.redirect(`/resumes/${req.params.id}`);

});


// ==========================================
// DELETE RESUME
// ==========================================

exports.delete = asyncHandler(async (req, res) => {

    const resume = await model(req).findByIdAndDelete(req.params.id);

    if (resume) {

        await removeFile(resume.image);

        await Promise.all(
            resume.documents.map(removeFile)
        );

    }

    res.redirect('/resumes');

});