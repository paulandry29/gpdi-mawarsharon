import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // 1. Create Admin
  const adminEmail = 'admin'
  const existingAdmin = await prisma.admin.findUnique({
    where: { email: adminEmail }
  })

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin', 10)
    await prisma.admin.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: 'Administrator',
      }
    })
    console.log('✅ Admin created: admin / admin')
  }

  // 2. Create sample Worship Schedules
  // const schedulesCount = await prisma.worshipSchedule.count()
  // if (schedulesCount === 0) {
  //   await prisma.worshipSchedule.createMany({
  //     data: [
  //       {
  //         dayOfWeek: 'Minggu',
  //         time: '08:00 WIB',
  //         title: 'Ibadah Raya I',
  //         description: 'Ibadah umum hari Minggu pagi',
  //         location: 'Gedung Utama',
  //         isActive: true,
  //         order: 1
  //       },
  //       {
  //         dayOfWeek: 'Selasa',
  //         time: '18:00 WIB',
  //         title: 'Ibadah Kaum Wanita (Pelwap)',
  //         description: '-',
  //         location: 'Gedung Utama',
  //         isActive: true,
  //         order: 2
  //       },
  //       {
  //         dayOfWeek: 'Rabu',
  //         time: '18:30 WIB',
  //         title: 'Ibadah Doa Malam',
  //         description: 'Persekutuan doa tengah minggu',
  //         location: 'Gedung Utama',
  //         isActive: true,
  //         order: 3
  //       }
  //     ]
  //   })
  //   console.log('✅ Worship schedules created')
  // }

  console.log('Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
