import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
  BelongsToMany,
  Default,
  Unique,
} from 'sequelize-typescript';
import { Interest } from './Interest';
import { UserInterest } from './UserInterest';
import { Post } from './Post';
import { Comment } from './Comment';

export type UserRole = 'MENTOR' | 'MENTEE' | 'ADMIN';
export type UserStatus = 'PENDING' | 'ACTIVE' | 'DECLINED';

@Table({ tableName: 'users', timestamps: true })
export class User extends Model {
  @Column({ type: DataType.UUID, defaultValue: DataType.UUIDV4, primaryKey: true })
  id!: string;

  @Column({ type: DataType.STRING, allowNull: false })
  name!: string;

  @Unique
  @Column({ type: DataType.STRING, allowNull: false })
  email!: string;

  @Column({ type: DataType.STRING, allowNull: false })
  passwordHash!: string;

  @Column({ type: DataType.ENUM('MENTOR', 'MENTEE', 'ADMIN'), allowNull: false })
  role!: UserRole;

  @Default('PENDING')
  @Column({ type: DataType.ENUM('PENDING', 'ACTIVE', 'DECLINED'), allowNull: false })
  status!: UserStatus;

  @Column({ type: DataType.TEXT, allowNull: true })
  bio!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  avatarUrl!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  school!: string | null;

  @Column({ type: DataType.INTEGER, allowNull: true })
  yearLevel!: number | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  whyMentor!: string | null;

  @Default(0)
  @Column({ type: DataType.INTEGER })
  points!: number;

  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  isVerified!: boolean;

  @BelongsToMany(() => Interest, () => UserInterest)
  interests!: Interest[];

  @HasMany(() => Post)
  posts!: Post[];

  @HasMany(() => Comment)
  comments!: Comment[];
}
