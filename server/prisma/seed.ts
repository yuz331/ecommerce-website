import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Categories
  const electronics = await prisma.category.create({
    data: { name: 'Electronics' }
  })

  const clothing = await prisma.category.create({
    data: { name: 'Clothing' }
  })

  const books = await prisma.category.create({
    data: { name: 'Books' }
  })

  // Products
  await prisma.product.createMany({
    data: [
      {
        name: 'Wireless Headphones',
        description: 'Noise cancelling over-ear headphones',
        price: 199.99,
        imageUrl: 'https://images.unsplash.com/photo-1518444065439-e933c06ce9cd',
        brand: 'SoundMax',
        rating: 4.5,
        categoryId: electronics.id
      },
      {
        name: '4K Monitor',
        description: '27-inch 4K UHD display',
        price: 329.00,
        imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf',
        brand: 'ViewPro',
        rating: 4.7,
        categoryId: electronics.id
      },
      {
        name: 'Classic Hoodie',
        description: 'Soft cotton hoodie',
        price: 59.99,
        imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab',
        brand: 'UrbanWear',
        rating: 4.3,
        categoryId: clothing.id
      },
      {
        name: 'Running Shoes',
        description: 'Lightweight running shoes',
        price: 120.00,
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
        brand: 'RunFast',
        rating: 4.6,
        categoryId: clothing.id
      },
      {
        name: 'Clean Code',
        description: 'A Handbook of Agile Software Craftsmanship',
        price: 39.95,
        imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794',
        brand: 'Prentice Hall',
        rating: 4.9,
        categoryId: books.id
      }
    ]
  })

  console.log('✅ Seed data inserted')
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect())

