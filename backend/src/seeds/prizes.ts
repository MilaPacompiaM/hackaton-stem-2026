import { Prize } from '../models/Prize';

const PRIZES = [
  { name: 'Local ice-cream voucher', pointsCost: 10, quantity: 5 },
  { name: 'Cinema ticket', pointsCost: 25, quantity: 5 },
  { name: 'Bookstore gift card ($10)', pointsCost: 30, quantity: 5 },
  { name: 'Science kit', pointsCost: 50, quantity: 5 },
  { name: 'Museum day pass', pointsCost: 40, quantity: 5 },
  { name: 'Online course coupon', pointsCost: 60, quantity: 5 },
  { name: 'Stationery pack', pointsCost: 15, quantity: 5 },
  { name: 'STEM magazine subscription (1 month)', pointsCost: 35, quantity: 5 },
  { name: 'Tech sticker pack', pointsCost: 10, quantity: 5 },
  { name: 'Escape room ticket', pointsCost: 70, quantity: 5 },
];

export async function seedPrizes(): Promise<void> {
  console.log('Seeding prizes...');
  for (const prizeData of PRIZES) {
    const existing = await Prize.findOne({ where: { name: prizeData.name } });
    if (!existing) {
      await Prize.create(prizeData);
    }
  }
  console.log(`Seeded ${PRIZES.length} prizes.`);
}
