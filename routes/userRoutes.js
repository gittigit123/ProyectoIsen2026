// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const multer = require('multer');
const path = require('path');

// Configuración multer: guardar en public/uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'public', 'uploads')),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${unique}${ext}`);
  }
});

const upload = multer({ storage });

// Rutas CRUD usuarios (upload.single('imagen') para formularios con imagen)
router.get('/', userController.user_index);
router.get('/create', userController.user_create_get);
router.post('/create', upload.single('imagen'), userController.user_create_post);
router.get('/editar/:id', userController.user_edit_get);
router.post('/editar/:id', upload.single('imagen'), userController.user_edit_post);
router.delete('/:id', userController.user_delete);

module.exports = router;
