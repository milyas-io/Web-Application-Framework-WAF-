const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const controller = require('../controllers/resumeController');
const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.doc', '.docx'];
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024, files: 6 }, fileFilter: (req, file, cb) => {
  if (allowed.includes(path.extname(file.originalname).toLowerCase())) return cb(null, true);
  cb(new Error('Only JPG, PNG, WEBP, PDF, DOC and DOCX files are allowed.'));
} });
const resumeUpload = upload.fields([{ name: 'image', maxCount: 1 }, { name: 'documents', maxCount: 5 }]);
router.get('/', controller.getAll);
router.get('/addNew', controller.showNewForm);
router.post('/', resumeUpload, controller.create);
router.get('/:id/edit', controller.showEditForm);
router.get('/:id', controller.getOne);
router.patch('/:id', resumeUpload, controller.update);
router.delete('/:id', controller.delete);
module.exports = router;
