import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  Default,
} from 'sequelize-typescript';
import { CareerPath } from './CareerPath';

@Table({ tableName: 'career_path_modules', timestamps: false })
export class CareerPathModule extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id!: number;

  @ForeignKey(() => CareerPath)
  @Column(DataType.INTEGER)
  careerPathId!: number;

  @BelongsTo(() => CareerPath)
  careerPath!: CareerPath;

  @Column({ type: DataType.STRING, allowNull: false })
  title!: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  description!: string;

  @Default(4)
  @Column(DataType.INTEGER)
  estimatedHours!: number;

  @Default(0)
  @Column(DataType.INTEGER)
  order!: number;
}
