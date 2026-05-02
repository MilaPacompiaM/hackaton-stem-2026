import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
} from 'sequelize-typescript';
import { User } from './User';
import { Interest } from './Interest';

@Table({ tableName: 'user_interests', timestamps: false })
export class UserInterest extends Model {
  @ForeignKey(() => User)
  @Column(DataType.UUID)
  userId!: string;

  @ForeignKey(() => Interest)
  @Column(DataType.INTEGER)
  interestId!: number;
}
