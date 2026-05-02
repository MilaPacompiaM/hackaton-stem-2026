import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { User } from './User';
import { Prize } from './Prize';

@Table({ tableName: 'redemptions', timestamps: true })
export class Redemption extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id!: number;

  @ForeignKey(() => User)
  @Column(DataType.UUID)
  menteeId!: string;

  @BelongsTo(() => User)
  mentee!: User;

  @ForeignKey(() => Prize)
  @Column(DataType.INTEGER)
  prizeId!: number;

  @BelongsTo(() => Prize)
  prize!: Prize;

  @Column(DataType.INTEGER)
  pointsSpent!: number;
}
