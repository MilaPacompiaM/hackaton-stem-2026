import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Interest } from '../models/Interest';
import { MenteeMentor } from '../models/MenteeMentor';
import { Op } from 'sequelize';

async function findInterestsByName(names: string[]): Promise<Interest[]> {
  return Interest.findAll({ where: { name: { [Op.in]: names } } });
}

export async function seedUsers(): Promise<void> {
  console.log('Seeding users...');

  // ─── Admins ───────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@1234', 12);

  const [alex] = await User.findOrCreate({
    where: { email: 'alex.morgan@admin.stemplatform.dev' },
    defaults: {
      name: 'Alex Morgan',
      passwordHash: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
      isVerified: true,
    },
  });
  if (!alex.isNewRecord) {
    await alex.update({ passwordHash: adminPassword, status: 'ACTIVE', isVerified: true });
  }

  const [jordan] = await User.findOrCreate({
    where: { email: 'jordan.lee@admin.stemplatform.dev' },
    defaults: {
      name: 'Jordan Lee',
      passwordHash: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
      isVerified: true,
    },
  });
  if (!jordan.isNewRecord) {
    await jordan.update({ passwordHash: adminPassword, status: 'ACTIVE', isVerified: true });
  }

  // ─── Mentors ──────────────────────────────────────────────────────────────
  const mentorPassword = await bcrypt.hash('Mentor@1234', 12);

  const mentorsData = [
    {
      email: 'sarah.chen@stemplatform.dev',
      name: 'Dr. Sarah Chen',
      bio: 'AI researcher with 10 years at leading tech companies. Specialises in machine learning and neural networks.',
      interests: ['Artificial Intelligence', 'Machine Learning', 'Data Science', 'Robotics', 'Mathematics', 'Software Engineering', 'Game Development'],
    },
    {
      email: 'aisha.patel@stemplatform.dev',
      name: 'Dr. Aisha Patel',
      bio: 'Quantum physicist and computing pioneer. Currently researching quantum algorithms at a national lab.',
      interests: ['Quantum Computing', 'Physics', 'Mathematics', 'Nanotechnology', 'Cybersecurity', 'Chemistry', 'Space & Astronomy'],
    },
    {
      email: 'maria.santos@stemplatform.dev',
      name: 'Dr. Maria Santos',
      bio: 'Cloud architect and DevOps expert. Helped dozens of startups scale their infrastructure to millions of users.',
      interests: ['Cloud Computing', 'Software Engineering', 'Cybersecurity', 'Data Science', 'Robotics', 'Electrical Engineering', 'Artificial Intelligence'],
    },
    {
      email: 'priya.nair@stemplatform.dev',
      name: 'Dr. Priya Nair',
      bio: 'Biomedical engineer developing next-gen prosthetics. Bridging biology and engineering to change lives.',
      interests: ['Biomedical Engineering', 'Genetics & Biotechnology', 'Nanotechnology', 'Chemistry', 'Physics', 'Mathematics', 'Environmental Science'],
    },
    {
      email: 'james.wright@stemplatform.dev',
      name: 'Dr. James Wright',
      bio: 'Automation and robotics engineer. Lead engineer on industrial automation projects across Australia.',
      interests: ['Robotics', 'Electrical Engineering', 'Artificial Intelligence', 'Software Engineering', 'Cloud Computing', 'Mathematics', 'Game Development'],
    },
  ];

  const mentorUsers: User[] = [];
  for (const data of mentorsData) {
    const [user] = await User.findOrCreate({
      where: { email: data.email },
      defaults: {
        name: data.name,
        passwordHash: mentorPassword,
        role: 'MENTOR',
        status: 'ACTIVE',
        bio: data.bio,
        isVerified: true,
      },
    });
    if (!user.isNewRecord) {
      await user.update({ passwordHash: mentorPassword, status: 'ACTIVE', isVerified: true, bio: data.bio });
    }
    const foundInterests = await findInterestsByName(data.interests);
    await (user as any).$set('interests', foundInterests);
    mentorUsers.push(user);
  }

  // ─── Mentees ──────────────────────────────────────────────────────────────
  const menteePassword = await bcrypt.hash('Mentee@1234', 12);

  const menteesData = [
    {
      email: 'emma.thompson@student.dev',
      name: 'Emma Thompson',
      school: 'Sydney High School',
      yearLevel: 11,
      whyMentor: 'I want to pursue AI engineering and need guidance on the right subjects and university pathways.',
      interests: ['Artificial Intelligence', 'Mathematics', 'Software Engineering', 'Data Science', 'Robotics', 'Game Development', 'Machine Learning'],
    },
    {
      email: 'liam.nguyen@student.dev',
      name: 'Liam Nguyen',
      school: 'Melbourne Grammar',
      yearLevel: 10,
      whyMentor: 'Fascinated by quantum computing and space. I want a mentor who can help me understand if this is a realistic career.',
      interests: ['Quantum Computing', 'Physics', 'Space & Astronomy', 'Mathematics', 'Chemistry', 'Nanotechnology', 'Robotics'],
    },
    {
      email: 'olivia.kowalski@student.dev',
      name: 'Olivia Kowalski',
      school: 'Brisbane State High',
      yearLevel: 12,
      whyMentor: 'I want to work in cloud computing but don\'t know where to start. A mentor could really help me build my skills.',
      interests: ['Cloud Computing', 'Software Engineering', 'Cybersecurity', 'Data Science', 'Artificial Intelligence', 'Game Development', 'Mathematics'],
    },
    {
      email: 'noah.williams@student.dev',
      name: 'Noah Williams',
      school: 'Perth Modern School',
      yearLevel: 11,
      whyMentor: 'Passionate about biomedical engineering and want to help people with disabilities through technology.',
      interests: ['Biomedical Engineering', 'Chemistry', 'Physics', 'Genetics & Biotechnology', 'Environmental Science', 'Mathematics', 'Nanotechnology'],
    },
    {
      email: 'chloe.abdi@student.dev',
      name: 'Chloe Abdi',
      school: 'Adelaide High School',
      yearLevel: 10,
      whyMentor: 'I love automation and robotics. I want guidance on how to prepare for an engineering degree.',
      interests: ['Robotics', 'Electrical Engineering', 'Artificial Intelligence', 'Software Engineering', 'Mathematics', 'Physics', 'Game Development'],
    },
  ];

  const menteeUsers: User[] = [];
  for (const data of menteesData) {
    const [user] = await User.findOrCreate({
      where: { email: data.email },
      defaults: {
        name: data.name,
        passwordHash: menteePassword,
        role: 'MENTEE',
        status: 'ACTIVE',
        school: data.school,
        yearLevel: data.yearLevel,
        whyMentor: data.whyMentor,
      },
    });
    if (!user.isNewRecord) {
      await user.update({
        passwordHash: menteePassword,
        status: 'ACTIVE',
        school: data.school,
        yearLevel: data.yearLevel,
        whyMentor: data.whyMentor,
      });
    }
    const foundInterests = await findInterestsByName(data.interests);
    await (user as any).$set('interests', foundInterests);
    menteeUsers.push(user);
  }

  // ─── Mentor assignments ────────────────────────────────────────────────────
  // Emma → Dr. Sarah Chen (index 0 → 0)
  // Liam → Dr. Aisha Patel (index 1 → 1)
  // Olivia → Dr. Maria Santos (index 2 → 2)
  // Noah → Dr. Priya Nair (index 3 → 3)
  // Chloe has no mentor
  const assignments: Array<[number, number]> = [
    [0, 0], // Emma → Sarah
    [1, 1], // Liam → Aisha
    [2, 2], // Olivia → Maria
    [3, 3], // Noah → Priya
  ];

  for (const [menteeIdx, mentorIdx] of assignments) {
    const mentee = menteeUsers[menteeIdx];
    const mentor = mentorUsers[mentorIdx];
    await MenteeMentor.findOrCreate({
      where: { menteeId: mentee.id },
      defaults: { mentorId: mentor.id },
    });
  }

  console.log('Seeded 2 admins, 5 mentors, 5 mentees, and mentor assignments.');
}
