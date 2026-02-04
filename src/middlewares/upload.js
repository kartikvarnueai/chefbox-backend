import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Helper to ensure directory exists
const ensureFolder = (folder) => {
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
  }
};

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Get type from query (e.g., ?type=logo or ?type=menuitems)
    let type = req.query.type || 'general';

    // Sanitize type to prevent directory traversal
    type = type.replace(/[^a-zA-Z0-9_-]/g, '');

    // Target: Restaurant Backend/public/uploads/{type}
    // Using process.cwd() ensures we target the root public folder, not src/public
    const folder = path.join(process.cwd(), 'public', 'uploads', type);

    ensureFolder(folder);
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    // Extract extension
    const ext = path.extname(file.originalname);
    // Default name strategy (Sanitized Original Name)
    let finalName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');

    // If User is authenticated (req.user exists), use User Name + Phone
    if (req.user) {
      const userName = (req.user.Name || 'User').replace(/[^a-zA-Z0-9]/g, '');
      const userPhone = (req.user.Phone || 'NoPhone');
      finalName = `${userName}_${userPhone}`;
    }

    // Final filename: Name_Phone_Timestamp.extension
    cb(null, `${finalName}_${Date.now()}${ext}`);
  }
});

// Multer instance
export const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images (JPG, PNG, WEBP) are allowed.'), false);
    }
  }
});
