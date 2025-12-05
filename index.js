import express from "express";
import { configDotenv } from "dotenv";
import { UserRepository } from "./user-repository.js";
import jwt from 'jsonwebtoken';
import cookieParser from "cookie-parser";
import path from 'path';
import { fileURLToPath } from 'url';

// Helper para __dirname en módulos ES
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

configDotenv();

const app = express();
app.use(express.json());
app.use(cookieParser());
// Servir archivos estáticos desde el directorio 'public'
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT ?? 3000;
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
  //res.send('<h1>GET request to the homepage</h1>');
});


app.post('/login', async (req, res) => {
  // Extraemos el usuario y contraseña proporcionados en el body de la peticion POST
  const {username, password} = req.body;

  // Intentamos hacer el proceso de inicio de sesion
  try{
    // Validamos el usuario y contraseña con la clase UserRepository del archivo user-repository.js
    const user = await UserRepository.login({username, password});

    // Creamos un token con JWT JsonWebToken como un recurso para mantener la sesion iniciada
    //El token solo se crea si la validacion de usuario y contraseña fueron correctos
    const token = jwt .sign(
      {
        //Datos almacenados en el token
        id: user._id,
        username: user.username,
      },
      //palabra secreta del token guardada en .env
      process.env.SECRET_JWT_KEY,
      {
        //Tiempo vida del token
        expiresIn: '1h'
      }
    );

    //Retorna el usuario junto con el token en una cookie
    res
      .cookie('access_token', token, {
        httpOnly: true, // la cookien solo ese puede acceder desde el servidor
        secure: process.env.NODE_ENV === 'production', //la cookie solo se puede acceder en https
        sameSite:'strict', // la cookie solo se puede acceder en el mismo dominio
        maxAge: 1000*60*60 // la cookie tine un tiempo de validez de una hora
      })
      .send({user, token});
  }catch(error){
    // Retorna un mensaje de error si hubo algun problema con la validacion
    res.status(401).send(error.message);
  }
});


app.post('/register', async (req, res) => {
  const {username, password} = req.body;
  //console.log('req.body',req.body);
  /* const username = req.body.username;
  const password = req.body.password; */
  try{
    const id = await UserRepository.create({username, password});
    res.send({id});
  }catch(error) {
    res.status(400).send(error.message);
  }
 //res.send('hola');
});


app.post('/logout', (req, res) => {
  res.send('logout');
});

// Esta ruta solo sera accesible para los usuarios que hayan iniciado sesion y su sesion se encuentre activa
app.get('/protected', (req, res) => {
  const token = req.cookies.access_token;
  if(!token){res.status(401).send('Access not authorized!');}
  try{
    const data_token = jwt.verify(token, process.env.SECRET_JWT_KEY);
    
    res.send(`Bienvenido ${data_token.username}!`);
  }catch(error){
    res.status(401).send('Access unauthorized');
  }
});

app.listen(PORT, () =>{
    console.log(`server running on port ${PORT}`);
});