import app from './app';
import { env } from './config/env.config';
import { prisma } from './shared/database/prisma.client';

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log('✅ Conectado a PostgreSQL (refinansaperu_plataforma_db)');

    app.listen(env.PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
}

bootstrap();