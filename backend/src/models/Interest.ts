import {
  Table,
  Column,
  Model,
  DataType,
  BelongsToMany,
  Unique,
} from 'sequelize-typescript';
import { User } from './User';
import { UserInterest } from './UserInterest';

@Table({ tableName: 'interests', timestamps: false })
export class Interest extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id!: number;

  @Unique
  @Column({ type: DataType.STRING, allowNull: false })
  name!: string;

  @BelongsToMany(() => User, () => UserInterest)
  users!: User[];
}
