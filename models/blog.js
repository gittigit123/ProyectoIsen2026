// models/blog.js


const mongooseModel = require('mongoose');
const Schema = mongooseModel.Schema;


// Esquema del Blog
const blogSchema = new Schema({
title: {
type: String,
required: [true, 'por favor introduzca un nombre'],
},
snippet: {
type: String,
required: [true, 'por favor introduzca un snippet']
},
body: {
type: String,
required: [true, 'por favor introduzca un cuerpo'],
}
}, { timestamps: true }); // timestamps crea createdAt y updatedAt automáticamente


const Blog = mongooseModel.model('Blog', blogSchema);
module.exports = Blog;


//