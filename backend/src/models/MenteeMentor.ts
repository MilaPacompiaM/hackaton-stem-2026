import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { User } from './User';

@Table({ tableName: 'mentee_mentor', timestamps: true })
export class MenteeMentor extends Model {
  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, unique: true })
  menteeId!: string;

  @BelongsTo(() => User, 'menteeId')
  mentee!: User;

  @ForeignKey(() => User)
  @Column(DataType.UUID)
  mentorId!: string;

  @BelongsTo(() => User, 'mentorId')
  mentor!: User;
}
