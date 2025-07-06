import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { User } from './User';
import { Device } from './Device';

@Entity()
export class Token {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  token: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' }) // 👈 明确指定外键字段名
  user: User;

  @ManyToOne(() => Device)
  device: Device;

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
