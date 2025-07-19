import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AdminToken } from './AdminToken';

@Entity()
export class AdminUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    unique: true,
    nullable: false,
  })
  b_user_id: string; // UUID，业务传参用

  @Column({ unique: true })
  userAccount: string; // 账号，唯一

  @Column()
  password: string; // 密码

  @OneToMany(() => AdminToken, (token) => token.adminUser)
  tokens: AdminToken[];

  @CreateDateColumn({ type: 'timestamp' })
  create_time?: Date; // 创建时间

  @UpdateDateColumn({ type: 'timestamp' })
  update_time?: Date; // 更新时间

  @DeleteDateColumn({ type: 'timestamp' })
  delete_time?: Date; // 删除时间
}
