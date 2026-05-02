import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { User } from './User';
import { CareerPath } from './CareerPath';

@Table({ tableName: 'quiz_results', timestamps: true })
export class QuizResult extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id!: number;

  @ForeignKey(() => User)
  @Column(DataType.UUID)
  menteeId!: string;

  @BelongsTo(() => User)
  mentee!: User;

  @ForeignKey(() => CareerPath)
  @Column(DataType.INTEGER)
  careerPathId!: number;

  @BelongsTo(() => CareerPath)
  careerPath!: CareerPath;

  @Column({ type: DataType.JSON, allowNull: false })
  answersJson!: object;
}
