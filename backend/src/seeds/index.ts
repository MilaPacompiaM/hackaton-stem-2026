import { initDatabase, sequelize } from '../config/database';
import { seedInterests } from './interests';
import { seedUsers } from './mockUsers';
import { seedCareerPaths } from './careerPaths';
import { seedPrizes } from './prizes';
import { seedPosts } from './posts';

async function runSeed(): Promise<void> {
  const shouldReset = process.argv.includes('--reset');
  await initDatabase();

  if (shouldReset) {
    console.log('Resetting database...');
    // Truncate in reverse dependency order to avoid FK violations
    await sequelize.query('SET session_replication_role = replica');
    await sequelize.query('TRUNCATE TABLE comments RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE posts RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE redemptions RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE prizes RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE quiz_results RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE mentee_career_progress RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE mentee_mentor RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE career_path_modules RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE career_paths RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE user_interests RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE users RESTART IDENTITY CASCADE');
    await sequelize.query('TRUNCATE TABLE interests RESTART IDENTITY CASCADE');
    await sequelize.query('SET session_replication_role = DEFAULT');
    console.log('Database reset complete.');
  }

  await seedInterests();
  await seedUsers();
  await seedCareerPaths();
  await seedPrizes();
  await seedPosts();

  console.log('\n=== SEED COMPLETE ===');
  console.log('\nMock Credentials:');
  console.log('MENTORS:');
  console.log('  sarah.chen@stemplatform.dev / Mentor@1234');
  console.log('  aisha.patel@stemplatform.dev / Mentor@1234');
  console.log('  maria.santos@stemplatform.dev / Mentor@1234');
  console.log('  priya.nair@stemplatform.dev / Mentor@1234');
  console.log('  james.wright@stemplatform.dev / Mentor@1234');
  console.log('MENTEES:');
  console.log('  emma.thompson@student.dev / Mentee@1234');
  console.log('  liam.nguyen@student.dev / Mentee@1234');
  console.log('  olivia.kowalski@student.dev / Mentee@1234');
  console.log('  noah.williams@student.dev / Mentee@1234');
  console.log('  chloe.abdi@student.dev / Mentee@1234');
  console.log('ADMINS:');
  console.log('  alex.morgan@admin.stemplatform.dev / Admin@1234');
  console.log('  jordan.lee@admin.stemplatform.dev / Admin@1234');

  process.exit(0);
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
