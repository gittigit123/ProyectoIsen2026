// models/user.js
// Esquema User EXACTO a tus instrucciones, con validaciones completas

const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcrypt');

// Regex para nombres y apellidos
const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]+$/u;

const userSchema = new mongoose.Schema({

  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    validate: {
      validator: v => nameRegex.test(v),
      message: 'El nombre solo puede contener letras'
    }
  },

  apellidos: {
    type: String,
    required: [true, 'Los apellidos son obligatorios'],
    validate: {
      validator: v => nameRegex.test(v),
      message: 'Los apellidos solo pueden contener letras'
    }
  },

  sexo: {
    type: String,
    required: [true, 'El sexo es obligatorio'],
    enum: {
      values: ['Masculino', 'Femenino', 'No binario', 'Trans', 'Otro'],
      message: 'Sexo no válido'
    }
  },

  fechaNacimiento: {
    type: Date,
    required: [true, 'La fecha de nacimiento es obligatoria'],
    validate: {
      validator: v => validator.isDate(v),
      message: 'Debe ingresar una fecha válida'
    }
  },

  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    lowercase: true,
    validate: {
      validator: v => validator.isEmail(v),
      message: 'El email no es válido'
    }
  },

  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    validate: {
      validator: v => validator.isStrongPassword(v, {
        minLength: 6,
        minLowercase: 1,
        minUppercase: 1,
        minSymbols: 1
      }),
      message: 'La contraseña debe tener mínimo 6 caracteres, 1 mayúscula, 1 minúscula y 1 símbolo'
    }
  },

  imagen: {
    type: String,
    default: ''
  }

}, { timestamps: true });

// Hash de contraseña antes de guardar
userSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    try {
      const salt = await bcrypt.genSalt();
      this.password = await bcrypt.hash(this.password, salt);
      next();
    } catch (err) {
      next(err);
    }
  } else {
    next();
  }
});

userSchema.pre('findOneAndUpdate', async function(next) {
 const Update = await this.getUpdate();
 console.log(update);
 const salt = await bcrypt.genSalt();
 update.password = await bcrypt.hash(this.update.password, salt);
 next();
});

// Método para comparar contraseña (login)
userSchema.methods.comparePassword = function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
