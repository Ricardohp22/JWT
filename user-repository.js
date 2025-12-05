//Bibliotecas node (se puede anteponer node para identificarlas asi -> import crypto from 'node:crypto';

import crypto from 'crypto';

//Bibliotecas externas
import dbLocal from 'db-local';
import bcrypt from 'bcrypt';

const { Schema } = new dbLocal({ path: './db' });

const User = Schema('User', {
    _id: { type: String, required: true },
    username: { type: String, required: true },
    password: { type: String, required: true }
});

export class UserRepository {
    static async create({ username, password }) {
        // 1. Validaciones del username
        Validation.username(username);
        Validation.password(password);


        // 2. Asegurarse de que el username no existe
        const user = User.findOne({ username });
        if (user) throw new Error('username already exist');

        const id = crypto.randomUUID();
        const hashedPassword = await bcrypt.hash(password, 10);
        User.create({
            _id: id,
            username,
            password: hashedPassword
        }).save();
        return id;
    }
    static async login({ username, password }) {

        // 1. Validaciones del username
        Validation.username(username);
        Validation.password(password);

        // Verificar si el usuario se encuentra registrado
        const user = User.findOne({ username });
        if (!user) throw new Error('El usuario no ha sido registrado');
        const isValid = await bcrypt.compare(password, user.password);        
        if(!isValid){
            throw new Error('contraseña invalida');
        }
        return user;
    }
}
class Validation {
    static username(username) {
        if (typeof username != 'string') throw new Error('Username must be a string');
        if (username.length < 3) throw new Error('username must be at least 3 characters long');
    }
    static password(password) {
        if (typeof password != 'string') throw new Error('password must be a string');
        if (password.length < 6) throw new Error('password must be at least 6 characters long');
    }
}