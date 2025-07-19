import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { AdminUser } from './AdminUser';

@Entity()
export class AdminToken {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  token: string;

  @ManyToOne(() => AdminUser, (AdminUser) => AdminUser.tokens)
  @JoinColumn()
  adminUser: AdminUser;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  last_login_time?: Date;

  @Column({ type: 'timestamp', nullable: true })
  expire_time: Date;

  @CreateDateColumn({ type: 'timestamp' })
  create_time: Date;

  @DeleteDateColumn({ type: 'timestamp' })
  delete_time?: Date;
}
