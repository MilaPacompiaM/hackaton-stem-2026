import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
  Default,
  Unique,
} from 'sequelize-typescript';
import { CareerPathModule } from './CareerPathModule';

@Table({ tableName: 'career_paths', timestamps: false })
export class CareerPath extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id!: number;

  @Column({ type: DataType.STRING, allowNull: false })
  title!: string;

  @Unique
  @Column({ type: DataType.STRING, allowNull: false })
  slug!: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  description!: string;

  @Column({ type: DataType.STRING, allowNull: true })
  iconUrl!: string | null;

  @Default(0)
  @Column({ type: DataType.INTEGER })
  pointsReward!: number;

  @HasMany(() => CareerPathModule)
  modules!: CareerPathModule[];
}
