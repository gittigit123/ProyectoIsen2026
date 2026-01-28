// Aplicación Express unificada para Blogs + Usuarios (MVC)

const express = require('express');
const morgan = require('morgan'); // Middleware para logging de peticiones HTTP
const mongoose = require('mongoose'); // ODM para interactuar con MongoDB
const methodOverride = require('method-override'); // Permite usar PUT y DELETE en formularios HTML
const path = require('path'); // Utilidades para trabajar con rutas de archivos
const passport = require('passport') // Middleware de autenticación
const session = require('express-session') // Middleware para gestionar sesiones
const LocalStrategy = require('passport-local').Strategy // Estrategia de autenticación con usuario/contraseña
const bcrypt= require('bcrypt') // Librería para hashear y comparar contraseñas de forma segura
const app = express();
const User = require('./models/user'); // Modelo de usuario
const Blog = require('./models/blog'); // Modelo de blog

// conexion a mongodb
const dbURI = 'mongodb+srv://Userd:PWLwkR5e876@clusterisen.hnxdjzz.mongodb.net/?retryWrites=true&w=majority&appName=ClusterIsen';

// Importar rutas
const blogRoutes = require('./routes/blogRoutes'); // Rutas CRUD para blogs
const userRoutes = require('./routes/userRoutes'); // Rutas CRUD para usuarios

// Configuración de vistas
app.set('view engine', 'ejs'); // Establece EJS como motor de plantillas
app.set('views', path.join(__dirname, 'views')); // Define carpeta donde están las vistas

// Middlewares
app.use(express.static(path.join(__dirname, 'public'))); // Sirve archivos estáticos (CSS, JS, imágenes)
app.use(morgan('tiny')); // Registra cada petición HTTP en consola (formato minimizado)
app.use(express.urlencoded({ extended: true })); // Parsea datos de formularios HTML
app.use(express.json()); // Parsea JSON en el body de peticiones
app.use(methodOverride('_method')); // Permite usar métodos PUT y DELETE desde formularios HTML

// Configura estrategia de autenticación local (email + contraseña)
passport.use(new LocalStrategy(async(email, password, done) => {
  try{
      const user = await User.findOne({email}) // Busca usuario por email
      if(!user){
        return done (null, false, {message:'Usuario no encontrado'}) // Si no existe, retorna error
      }
      const isMatch = await bcrypt.compare(password, user.password) // Compara contraseña con el hash almacenado
      if (!isMatch){
          return done (null, false, {message: 'Constraseña incorrecta'}) // Si no coincide, retorna error
      }
      return done (null, user) // Autenticación exitosa
    }catch (error){return done(error)}} // Captura errores de la BD
))

// Serializa el usuario: guarda el ID en la sesión cuando el usuario inicia sesión
passport.serializeUser((user, done) => {
    done(null,user.id)
})

// Deserializa el usuario: recupera los datos completos del usuario desde el ID guardado en sesión
passport.deserializeUser(async (id, done) =>{
    try{
        const user = await User.findById(id) // Busca usuario por ID
        done(null, user)
    } catch (error){
      done(error) // Si hay error en BD, lo propaga
    }
})

// Configura sesiones del usuario
app.use(session({
    secret:'mi-secreto', // Clave secreta para firmar las cookies de sesión
    resave: false, // No resguarda sesión si no ha sido modificada
    saveUnitialized:false, // No crea sesión hasta que se guarden datos
    rolling:true, // Renueva la sesión con cada petición
    cookie:{maxAge:1000*60*60*24} // La sesión expira en 24 horas
}))

// Inicializa Passport y lo integra con sesiones
app.use(passport.initialize())
app.use(passport.session())

// Middleware que verifica si el usuario está autenticado
function ensureAuthenticated (req, res, next){
if(req.isAuthenticated()){ // Si está autenticado, continúa
    return next()
}
    res.redirect('/login') // Si no está autenticado, redirige a login
}

// Ruta para mostrar el formulario de login
app.get('/login', (req,res) =>{
res.render('login', {title: 'Login'}) // Renderiza la vista login.ejs

})

// Ruta para procesar el login: autentica y redirige según resultado
app.post('/login', passport.authenticate('local',{
   successRedirect:'/basededatos', // Si login es exitoso, va a basededatos
   failureRedirect:'/login' // Si falla, vuelve a login
}))

// Ruta protegida: muestra base de datos con usuarios y blogs
app.get('/basededatos', ensureAuthenticated, async (req,res) =>{
  try{
    const usuarios = await User.find().sort({createdAt:-1}) // Obtiene todos los usuarios, ordenados por más recientes
    const blogs = await Blog.find().sort({createdAt:-1}) // Obtiene todos los blogs, ordenados por más recientes
    res.render('basededatos',{title:'Base de Datos', usuarios,blogs}) // Renderiza la vista con los datos
  } catch (error){
    console.log(error)
    res.status(500).send('Error al obtener los usuarios') // Maneja errores de BD
  }})

// Conexión a BBDD
mongoose.connect(dbURI)
  .then(() => console.log('Conectado a MongoDB')) // Mensaje si la conexión es exitosa
  .catch(err => console.error('Error conectando a MongoDB:', err)); // Mensaje si falla la conexión


// INDEX UNIFICADO (blogs izquierda / users derecha)
app.get('/', async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 }).lean(); // Obtiene blogs ordenados por más recientes (.lean() optimiza la query)
    const users = await User.find().sort({ createdAt: -1 }).lean(); // Obtiene usuarios ordenados por más recientes
    res.render('index', { title: 'Inicio', blogs, users }); // Renderiza página principal con blogs y usuarios
  } catch (err) {
    console.error(err);
    res.status(500).send('Error interno'); // Maneja errores de BD
  }
});

// Rutas de blogs y usuarios
app.use('/blog', blogRoutes); // Monta las rutas de blogs en /blog
app.use('/user', userRoutes); // Monta las rutas de usuarios en /user

// Sobre nosotros
app.get('/about', (req, res) => {
  res.render('about', { title: 'Sobre nosotros' }); // Renderiza página about
});
app.get('/sobrenosotros', (req, res) => res.redirect('/about')); // Redirección de alias a /about


// Ruta de ejemplo para establecer cookies
app.get('/set-cookies', (req,res) => {
   //res.setHeader('Set-Cookie', 'newUser=true') // Forma alternativa de setear cookie (comentada)
   res.cookie('newUser',true) // Establece cookie simple sin opciones
   res.cookie('isEmployee',false,{maxAge:1000*60*60*24, httpOnly:true, secure:true}) // Establece cookie con opciones de seguridad
   res.send('Cookies seteadas')
})

// Ruta de ejemplo para leer cookies
app.get('/read-cookies', (req,res)=>{
    const cookies= req.cookies; // Obtiene todas las cookies de la petición
    console.log(cookies) // Las imprime en consola
    res.json(cookies) // Las envía como respuesta JSON
})


// 404 - Maneja rutas no encontradas
app.use((req, res) => {
  res.status(404).render('404', { title: '404 Not Found' }); // Renderiza página de error 404
});

// Servidor
const PORT = 3000;
app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`)); // Inicia servidor en puerto 3000
