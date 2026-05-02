import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { User } from './User';
import { CareerPathModule } from './CareerPathModule';

@Table({ tableName: 'mentee_career_progress', timestamps: true })
export class MenteeCareerProgress extends Model {
  @ForeignKey(() => User)
  @Column(DataType.UUID)
  menteeId!: string;

  @BelongsTo(() => User)
  mentee!: User;

  @ForeignKey(() => CareerPathModule)
  @Column(DataType.INTEGER)
  moduleId!: number;

  @BelongsTo(() => CareerPathModule)
  module!: CareerPathModule;

  @Column({ type: DataType.DATE, allowNull: true })
  completedAt!: Date | null;
}
