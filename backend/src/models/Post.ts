import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { User } from './User';
import { Comment } from './Comment';

@Table({ tableName: 'posts', timestamps: true })
export class Post extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id!: number;

  @ForeignKey(() => User)
  @Column(DataType.UUID)
  authorId!: string;

  @BelongsTo(() => User)
  author!: User;

  @Column({ type: DataType.STRING, allowNull: false })
  title!: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  body!: string;

  @Column({ type: DataType.STRING, allowNull: true })
  imageUrl!: string | null;

  @HasMany(() => Comment)
  comments!: Comment[];
}
