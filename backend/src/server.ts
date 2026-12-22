import app from './app';
import { runMigrations } from './config/db';
import { env } from './config/env';

runMigrations();

app.listen(env.port, () => {
  console.log(`Serveur démarré sur http://localhost:${env.port}`);
  console.log(`Swagger UI : http://localhost:${env.port}/api/docs`);
});