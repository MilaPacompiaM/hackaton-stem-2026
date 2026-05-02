import { Sequelize } from 'sequelize-typescript';
import { config } from './env';
import { User } from '../models/User';
import { Interest } from '../models/Interest';
import { UserInterest } from '../models/UserInterest';
import { CareerPath } from '../models/CareerPath';
import { CareerPathModule } from '../models/CareerPathModule';
import { MenteeCareerProgress } from '../models/MenteeCareerProgress';
import { MenteeMentor } from '../models/MenteeMentor';
import { Post } from '../models/Post';
import { Comment } from '../models/Comment';
import { Prize } from '../models/Prize';
import { Redemption } from '../models/Redemption';
import { QuizResult } from '../models/QuizResult';

export const sequelize = new Sequelize({
  dialect: 'postgres',
  host: config.db.host,
  port: config.db.port,
  username: config.db.user,
  password: config.db.pass,
  database: config.db.name,
  models: [
    User,
    Interest,
    UserInterest,
    CareerPath,
    CareerPathModule,
    MenteeCareerProgress,
    MenteeMentor,
    Post,
    Comment,
    Prize,
    Redemption,
    QuizResult,
  ],
  logging: config.nodeEnv === 'development' ? console.log : false,
});

export async function initDatabase(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
  console.log('Database synced');
}
