import { PrismaClient, Role, Sexo, EstadoUsuario } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Admin123*', 12); //Refinansa2026*

  const admin = await prisma.user.upsert({
    where: { email: 'admin@refinansaperu.com.pe' },
    update: {},
    create: {
      nroDocumento: '00000001',
     // username: 'admin',
      email: 'admin@refinansaperu.com.pe',
      fullName: 'Ruben Admin Refinansa',
      telefono: '999999999',
      direccion: 'Calle Gonzales Prada 585, Surquillo',
      sexo: Sexo.M,
      fechaNac: new Date('1995-01-01'),
      passwordHash,
      role: Role.ADMIN,
      estado: EstadoUsuario.ACTIVO,
      mustChangePassword: false
    },
  });

  console.log('Usuario administrador listo:', {
    id: admin.id,
    //username: admin.username,
    email: admin.email,
    role: admin.role,
  });
}

main()
  .catch((e) => {
    console.error('Error ejecutando seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });