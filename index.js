import express from "express";
import { configDotenv } from "dotenv";
import { UserRepository } from "./user-repository.js";
configDotenv();

const app = express();
app.use(express.json());

const PORT = process.env.PORT ?? 3000;
app.get('/', (req, res) => {
  res.send('<h1>GET request to the homepage</h1>');
});
app.post('/login', (req, res) => {
  res.send('post login');
});


app.post('/register', (req, res) => {
  const {username, password} = req.body;
  //console.log('req.body',req.body);
  /* const username = req.body.username;
  const password = req.body.password; */
  try{
    const id = UserRepository.create({username, password});
    res.send({id});
  }catch(error) {
    res.status(400).send(error.message);
  }
 //res.send('hola');
});


app.post('/logout', (req, res) => {
  res.send('logout');
});
app.get('/protected', (req, res) => {
  res.send('protected');
});

app.listen(PORT, () =>{
    console.log(`server running on port ${PORT}`);
});