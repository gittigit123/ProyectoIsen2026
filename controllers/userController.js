// controllers/userController.js
// Lógica para CRUD de usuarios. Maneja subida de imagen (multer en rutas).

const User = require('../models/user');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Normalizar errores
const handleErrors = (err) => {
  console.error(err);
  let errors = { nombre: '', apellidos: '', sexo: '', fechaNacimiento: '', email: '', password: '' };
  if (err.code === 11000) {
    errors.email = 'Ese email ya está registrado';
    return errors;
  }
  if (err.errors) {
    Object.values(err.errors).forEach(({ properties }) => {
      errors[properties.path] = properties.message;
    });
  } else if (err.message) {
    errors.password = err.message;
  }
  return errors;
};

// listar usuarios (vista)
const user_index = (req, res) => {
  User.find().sort({ createdAt: -1 })
    .then(users => res.render('user/index', { title: 'Usuarios', users }))
    .catch(err => {
      console.error(err);
      res.status(500).send('Error interno');
    });
};

// formulario crear
const user_create_get = (req, res) => {
  res.render('user/create', { title: 'Nuevo usuario' });
};

// crear usuario (req.file de multer opcional)
const user_create_post = async (req, res) => {
  try {
    const { nombre, apellidos, sexo, fechaNacimiento, email, password } = req.body;
    const imagen = req.file ? `/uploads/${req.file.filename}` : '';
    const user = new User({ nombre, apellidos, sexo, fechaNacimiento, email, password, imagen });
    await user.save();
    res.redirect('/');
  } catch (error) {
    // si multer subió archivo y hay error, eliminar fichero subido
    if (req.file) {
      const fp = path.join(__dirname, '..', 'public', 'uploads', req.file.filename);
      fs.unlink(fp, () => {});
    }
    const errors = handleErrors(error);
    res.status(400).render('user/create', { title: 'Nuevo usuario', errors, formData: req.body });
  }
};

// formulario editar
const user_edit_get = (req, res, next) => {
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id)) return next();
  User.findById(id)
    .then(user => user ? res.render('user/editar', { title: 'Editar Usuario', user }) : res.status(404).send('Usuario no encontrado'))
    .catch(err => {
      console.error(err);
      res.status(500).send('Error interno');
    });
};

// actualizar usuario (si req.file: imagen nueva)
const user_edit_post = async (req, res, next) => {
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id)) return next();

  try {
    const update = { ...req.body };
    if (req.file) update.imagen = `/uploads/${req.file.filename}`;
    // si la contraseña viene vacía, no la actualizamos
    if (!update.password) delete update.password;

    const user = await User.findByIdAndUpdate(id, update, { new: true, runValidators: true, context: 'query' });

    if (user) res.redirect('/');
    else next();
  } catch (error) {
    if (req.file) {
      const fp = path.join(__dirname, '..', 'public', 'uploads', req.file.filename);
      fs.unlink(fp, () => {});
    }
    const errors = handleErrors(error);
    res.status(400).render('user/editar', { title: 'Editar Usuario', user: { _id: id, ...req.body }, errors });
  }
};

// eliminar usuario
const user_delete = (req, res, next) => {
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id)) return next();
  User.findByIdAndDelete(id)
    .then(result => result ? res.redirect('/') : res.status(404).send('Usuario no encontrado'))
    .catch(err => {
      console.error(err);
      res.status(500).send('Error interno');
    });
};

module.exports = {
  user_index,
  user_create_get,
  user_create_post,
  user_edit_get,
  user_edit_post,
  user_delete
};
