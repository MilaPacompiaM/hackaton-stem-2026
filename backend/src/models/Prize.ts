import {
  Table,
  Column,
  Model,
  DataType,
  Default,
} from 'sequelize-typescript';

@Table({ tableName: 'prizes', timestamps: true })
export class Prize extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id!: number;

  @Column({ type: DataType.STRING, allowNull: false })
  name!: string;

  @Column({ type: DataType.STRING, allowNull: true })
  imageUrl!: string | null;

  @Default(0)
  @Column(DataType.INTEGER)
  pointsCost!: number;

  @Default(0)
  @Column(DataType.INTEGER)
  quantity!: number;
}
