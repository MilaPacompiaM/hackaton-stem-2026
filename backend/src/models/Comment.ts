import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Post } from './Post';
import { User } from './User';

@Table({ tableName: 'comments', timestamps: true })
export class Comment extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id!: number;

  @ForeignKey(() => Post)
  @Column(DataType.INTEGER)
  postId!: number;

  @BelongsTo(() => Post)
  post!: Post;

  @ForeignKey(() => User)
  @Column(DataType.UUID)
  authorId!: string;

  @BelongsTo(() => User)
  author!: User;

  @Column({ type: DataType.TEXT, allowNull: false })
  body!: string;
}
