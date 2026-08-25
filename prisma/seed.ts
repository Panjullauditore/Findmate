import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // 1. Create Admin User
  const adminPassword = await bcrypt.hash(process.env.ADMIN_SEED_PASSWORD || 'admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@findmate.com' },
    update: {
      emailVerified: new Date(),
    },
    create: {
      email: 'admin@findmate.com',
      username: 'Rezz[ADMIN]',
      fullName: 'Rezz[ADMIN]',
      password: adminPassword,
      role: 'ADMIN',
      emailVerified: new Date(),
    },
  })
  console.log(`✅ Admin user created: ${admin.email}`)

  // 2. Games Data
  const games = [
    {
      name: 'Mobile Legends',
      slug: 'mobile-legends',
      maxTeamSize: 5,
      roles: ['Tank', 'Fighter', 'Assassin', 'Mage', 'Marksman', 'Support'],
      ranks: ['Warrior', 'Elite', 'Master', 'Grandmaster', 'Epic', 'Legend', 'Mythic', 'Mythical Glory', 'Mythical Immortal'],
    },
    {
      name: 'Valorant',
      slug: 'valorant',
      maxTeamSize: 5,
      roles: ['Duelist', 'Initiator', 'Controller', 'Sentinel'],
      ranks: ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Immortal', 'Radiant'],
    },
    {
      name: 'Dota 2',
      slug: 'dota-2',
      maxTeamSize: 5,
      roles: ['Carry', 'Mid', 'Offlane', 'Soft Support', 'Hard Support'],
      ranks: ['Herald', 'Guardian', 'Crusader', 'Archon', 'Legend', 'Ancient', 'Divine', 'Immortal'],
    },
    {
      name: 'PUBG Mobile',
      slug: 'pubg-mobile',
      maxTeamSize: 4,
      roles: ['IGL', 'Fragger', 'Support', 'Sniper'],
      ranks: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Crown', 'Ace', 'Conqueror'],
    },
    {
      name: 'Free Fire',
      slug: 'free-fire',
      maxTeamSize: 4,
      roles: ['Rusher', 'Support', 'Sniper', 'Flanker'],
      ranks: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Heroic', 'Grandmaster'],
    },
    {
      name: 'Apex Legends',
      slug: 'apex-legends',
      maxTeamSize: 3,
      roles: ['Offensive', 'Defensive', 'Support', 'Recon'],
      ranks: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Apex Predator'],
    }
  ]

  // 3. Insert Games, Roles, and Ranks
  for (const gameData of games) {
    const game = await prisma.game.upsert({
      where: { slug: gameData.slug },
      update: {},
      create: {
        name: gameData.name,
        slug: gameData.slug,
        maxTeamSize: gameData.maxTeamSize,
      },
    })

    // Insert Roles
    for (const roleName of gameData.roles) {
      await prisma.gameRole.upsert({
        where: {
          gameId_name: {
            gameId: game.id,
            name: roleName,
          },
        },
        update: {},
        create: {
          gameId: game.id,
          name: roleName,
        },
      })
    }

    // Insert Ranks
    for (let i = 0; i < gameData.ranks.length; i++) {
      const rankName = gameData.ranks[i]
      await prisma.gameRank.upsert({
        where: {
          gameId_name: {
            gameId: game.id,
            name: rankName,
          },
        },
        update: {},
        create: {
          gameId: game.id,
          name: rankName,
          tierLevel: i + 1, // Higher index means higher rank
        },
      })
    }
    
    console.log(`✅ Seeded game: ${game.name} with roles and ranks.`)
  }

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
