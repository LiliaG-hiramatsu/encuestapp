import 'dotenv/config';
import mongoose from 'mongoose';
import app from '../app.js';

for (let variable of ['MONGO_URI', 'SECRET_KEY']) {
  if (!process.env[variable]) {
    console.error(`Falta la variable de entorno ${variable}`);
    process.exit(1);
  }
}

let port = process.env.PORT || 8080;
app.listen(port, () => console.log('server ready on port ' + port));

// Si la base no responde (por ejemplo, un cluster pausado), reintenta hasta conectarse
async function conectar() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log('database connected');
  } catch (error) {
    console.error('database error: ' + error.message);
    setTimeout(conectar, 15000);
  }
}
conectar();
