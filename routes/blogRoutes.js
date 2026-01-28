// routes/blogRoutes.js


const express = require('express');
const Router = express.Router();
const blogController = require('../controllers/blogController');


// Rutas principales del blog
Router.get('/', blogController.blog_index); // Mostrar todos los blogs
Router.get('/create', blogController.blog_create_get); // Formulario de creación
Router.post('/create', blogController.blog_create_post); // Crear blog nuevo
Router.get('/editar/:id', blogController.blog_edit_get); // Formulario de edición
Router.post('/editar/:id', blogController.blog_edit_post); // Guardar edición
Router.delete(['/:id', '/editar/:id'], blogController.blog_delete); // Eliminar blog


module.exports = Router;