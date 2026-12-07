import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { pool } from '../src/config/db.js'

dotenv.config({ quiet: true })

const LOCATIONS = ['Blantyre CBD', 'Machinjiri, Blantyre', 'Lilongwe Area 3', 'Mzuzu City Centre']

// Same 22 items as the frontend's original mock data, reshaped for the
// devices table. No photos are seeded — devices list with zero rows in
// device_photos and the frontend falls back to its icon placeholder, exactly
// like a freshly-approved listing would before an admin uploads real photos.
const DEVICES = [
  { name: 'Dell XPS 15', category: 'laptops', condition: 'New', price: 3325000, rating: 4.7, reviews: 128, specs: ['Intel Core i7', '16GB RAM', '512GB SSD', '4K OLED display'] },
  { name: 'Lenovo ThinkPad X1 Carbon Gen 11', category: 'laptops', condition: 'Refurbished', price: 2275000, originalPrice: 3150000, rating: 4.6, reviews: 74, specs: ['Intel Core i7', '16GB RAM', '1TB SSD', 'Carbon-fibre chassis'] },
  { name: 'HP Spectre x360', category: 'laptops', condition: 'New', price: 2710000, rating: 4.5, reviews: 61, specs: ['Intel Core i7', '16GB RAM', '512GB SSD', '2-in-1 convertible'] },
  { name: 'ASUS ROG Zephyrus G14', category: 'laptops', condition: 'New', price: 2975000, rating: 4.8, reviews: 203, specs: ['AMD Ryzen 9', 'RTX 4060', '16GB RAM', '165Hz display'] },
  { name: 'Lenovo IdeaPad Slim 5', category: 'laptops', condition: 'Secondhand', price: 960000, originalPrice: 1400000, rating: 4.3, reviews: 39, specs: ['AMD Ryzen 5', '8GB RAM', '256GB SSD', 'Light wear on lid'] },
  { name: 'MacBook Pro 14" M3 Pro', category: 'macbooks', condition: 'New', price: 3850000, rating: 4.9, reviews: 312, specs: ['M3 Pro chip', '18GB RAM', '512GB SSD', 'Liquid Retina XDR'], featured: true },
  { name: 'MacBook Air 15" M2', category: 'macbooks', condition: 'New', price: 2360000, rating: 4.8, reviews: 267, specs: ['M2 chip', '8-core GPU', '16GB RAM', '256GB SSD'] },
  { name: 'MacBook Pro 16" M3 Max', category: 'macbooks', condition: 'New', price: 6125000, rating: 4.9, reviews: 145, specs: ['M3 Max chip', '36GB RAM', '1TB SSD', 'Space Black'] },
  { name: 'MacBook Air 13" M1', category: 'macbooks', condition: 'Secondhand', price: 1310000, originalPrice: 1750000, rating: 4.6, reviews: 98, specs: ['M1 chip', '8GB RAM', '256GB SSD', '90%+ battery health'] },
  { name: 'MacBook Pro 13" (Intel)', category: 'macbooks', condition: 'Refurbished', price: 1135000, originalPrice: 2275000, rating: 4.4, reviews: 52, specs: ['Intel Core i5', '8GB RAM', '256GB SSD', 'Certified refurbished'] },
  { name: 'iPhone 15 Pro Max', category: 'iphones', condition: 'New', price: 2100000, rating: 4.8, reviews: 421, specs: ['256GB', 'Titanium Blue', 'A17 Pro chip'], featured: true },
  { name: 'iPhone 15', category: 'iphones', condition: 'New', price: 1400000, rating: 4.7, reviews: 356, specs: ['128GB', 'Pink', 'Dynamic Island'] },
  { name: 'iPhone 14', category: 'iphones', condition: 'Secondhand', price: 960000, originalPrice: 1400000, rating: 4.5, reviews: 187, specs: ['128GB', 'Midnight', '90% battery health'] },
  { name: 'iPhone 13', category: 'iphones', condition: 'Refurbished', price: 785000, originalPrice: 1225000, rating: 4.5, reviews: 164, specs: ['128GB', 'Starlight', 'Certified refurbished'] },
  { name: 'iPhone SE (3rd Gen)', category: 'iphones', condition: 'New', price: 750000, rating: 4.4, reviews: 91, specs: ['64GB', 'Midnight', 'A15 Bionic chip'] },
  { name: 'Samsung Galaxy S24 Ultra', category: 'androids', condition: 'New', price: 2275000, rating: 4.8, reviews: 298, specs: ['512GB', 'Titanium Gray', 'S Pen included'] },
  { name: 'Google Pixel 8 Pro', category: 'androids', condition: 'New', price: 1750000, rating: 4.7, reviews: 176, specs: ['256GB', 'Obsidian', 'AI-powered camera'] },
  { name: 'OnePlus 12', category: 'androids', condition: 'New', price: 1400000, rating: 4.6, reviews: 84, specs: ['256GB', 'Flowy Emerald', 'Snapdragon 8 Gen 3'] },
  { name: 'Samsung Galaxy S22', category: 'androids', condition: 'Secondhand', price: 700000, originalPrice: 1225000, rating: 4.3, reviews: 112, specs: ['128GB', 'Phantom Black', 'Minor edge wear'] },
  { name: 'Xiaomi 13T Pro', category: 'androids', condition: 'Refurbished', price: 875000, originalPrice: 1225000, rating: 4.4, reviews: 47, specs: ['256GB', 'Black', 'Certified refurbished'] },
  { name: 'AirPods Pro (2nd Gen)', category: 'accessories', condition: 'New', price: 400000, rating: 4.7, reviews: 502, specs: ['Active noise cancellation', 'USB-C', 'Adaptive Audio'] },
  { name: 'Apple Magic Keyboard', category: 'accessories', condition: 'New', price: 175000, rating: 4.5, reviews: 143, specs: ['Wireless', 'Numeric keypad', 'Space Gray'] },
]

async function seed() {
  console.log('Seeding admin account...')
  const adminPasswordHash = await bcrypt.hash('ChangeMe123!', 10)
  await pool.query(
    `INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ['Mutech Admin', 'mutechinc7@gmail.com', adminPasswordHash]
  )

  console.log('Seeding demo buyer account...')
  const buyerPasswordHash = await bcrypt.hash('Password123!', 10)
  await pool.query(
    `INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ['Demo Buyer', 'buyer@example.com', buyerPasswordHash]
  )

  console.log(`Seeding ${DEVICES.length} devices...`)
  for (let i = 0; i < DEVICES.length; i++) {
    const d = DEVICES[i]
    await pool.query(
      `INSERT INTO devices
        (name, category, condition_tier, price, original_price, specs, location, rating, reviews, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.name,
        d.category,
        d.condition,
        d.price,
        d.originalPrice || null,
        JSON.stringify(d.specs),
        LOCATIONS[i % LOCATIONS.length],
        d.rating,
        d.reviews,
        Boolean(d.featured),
      ]
    )
  }

  console.log('Done.')
  console.log('Admin login  -> mutechinc7@gmail.com / ChangeMe123!')
  console.log('Buyer login  -> buyer@example.com / Password123!')
  await pool.end()
}

seed().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
