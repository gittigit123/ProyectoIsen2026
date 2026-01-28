// Importa el modelo del blog y mongoose para validaciones y tipos de ID
const BlogController = require('../models/blog');
const mongooseCtrl = require('mongoose');


// Función auxiliar para manejar errores de Mongoose
// Devuelve un objeto con mensajes claros para cada campo
const handleErrors = (err) => {
    console.log(err.message, err.code);
    let errors = { title: '', snippet: '', body: '' };

    // Error de duplicado (campo único)
    if (err.code === 11000) {
        errors.title = 'ese email ya esta registrado';
        return errors;
    }

    // Errores de validación de Mongoose
    if (err.message.includes('blog validation failed')) {
        Object.values(err.errors).forEach(({ properties }) => {
            errors[properties.path] = properties.message;
        });
    }

    return errors;
};


// Controladores del blog

// Mostrar todos los blogs, ordenados por fecha de creación
const blog_index = (req,res) => {
    BlogController.find().sort({createdAt:1})
        .then((resultado) => {
            res.render('blogs/index', { title: 'INICIO', blogs: resultado });
        })
        .catch((error) => console.log(error));
};

// Mostrar formulario para crear un nuevo blog
const blog_create_get = (req,res) => {
    res.render('blogs/create', { title: 'Nuevo blog' });
};

// Guardar un nuevo blog en la base de datos
const blog_create_post = (req,res) => {
    const blog = new BlogController(req.body);
    blog.save()
        .then((resultado) => {
            res.redirect('/')})
        .catch((error) => {
            const errors = handleErrors(error);
            res.status(400).json({ errors });
        });
};

// Mostrar formulario para editar un blog por ID
const blog_edit_get = (req,res,next) => {
    const id = req.params.id;

    // Verifica que el ID sea válido
    if (!mongooseCtrl.Types.ObjectId.isValid(id)) return next();

    BlogController.findById(id)
        .then((resultado) => {
            if (resultado) {
                res.render('blogs/editar', { title:'editar blog', blog:resultado });
            } else {
                res.status(404).send('Blog no encontrado');
            }
        })
        .catch((error) => console.log(error));
};

// Guardar cambios de un blog editado
const blog_edit_post = (req,res,next) => {
    const id = req.params.id;

    if (!mongooseCtrl.Types.ObjectId.isValid(id)) return next();

    BlogController.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true,   // <--- activa validación
        context: 'query'       // <--- necesario para ciertas validaciones
    })
    .then((resultado) => {
        if (resultado) res.redirect('/');
        else next(); // no encontrado
    })
    .catch((error) => {
        const errors = handleErrors(error);
        res.status(400).json({ errors });
    });
};

// Eliminar un blog por ID
const blog_delete = (req,res,next) => {
    const id = req.params.id;

    if (!mongooseCtrl.Types.ObjectId.isValid(id)) return next();

    BlogController.findByIdAndDelete(id)
        .then((resultado) => {
            if (resultado) res.redirect('/');
            else res.status(404).send('Blog no encontrado');
        })
        .catch((error) => console.log(error));
};

module.exports = {
    blog_index,
    blog_create_get,
    blog_create_post,
    blog_edit_get,
    blog_edit_post,
    blog_delete
};