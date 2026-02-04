import express from 'express';
import multer from 'multer';
import { downloadTemplate, validateImport, commitImport } from '../controllers/importController.js';

const router = express.Router();

// Memory storage for multer (files processed in RAM)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Routes
router.get('/:module/template', downloadTemplate);
router.post('/:module/validate', upload.single('file'), validateImport);
router.post('/:module/validate-data', express.json(), (req, res, next) => {
    // Ensure JSON body parsing is active if not global
    next();
}, (req, res) => {
    // This is a bit redundant if express.json() is global, but safe
    import('../controllers/importController.js').then(ctrl => ctrl.validateData(req, res));
});
router.post('/:module/commit', commitImport);

export default router;
