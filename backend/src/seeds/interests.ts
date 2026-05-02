import { Interest } from '../models/Interest';

const INTERESTS = [
  'Artificial Intelligence',
  'Robotics',
  'Quantum Computing',
  'Data Science',
  'Cybersecurity',
  'Biomedical Engineering',
  'Space & Astronomy',
  'Environmental Science',
  'Mathematics',
  'Chemistry',
  'Physics',
  'Software Engineering',
  'Cloud Computing',
  'Machine Learning',
  'Nanotechnology',
  'Genetics & Biotechnology',
  'Electrical Engineering',
  'Game Development',
];

export async function seedInterests(): Promise<void> {
  console.log('Seeding interests...');
  for (const name of INTERESTS) {
    await Interest.findOrCreate({ where: { name } });
  }
  console.log(`Seeded ${INTERESTS.length} interests.`);
}
