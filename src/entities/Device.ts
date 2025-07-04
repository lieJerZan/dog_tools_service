import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToMany,
  JoinColumn
} from 'typeorm';
import { User } from './User';
import { Token } from './Token';

@Entity()
export class Device {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  bios_sn: string;

  @Column({ unique: true })
  system_sn: string;

  @Column({ unique: true })
  device_uuid: string;

  @ManyToOne(() => User, (user) => user.devices)
  @JoinColumn({ name: 'userId' }) // 👈 明确指定外键字段名
  user: User;

  @OneToMany(() => Token, (token) => token.device)
  tokens: Token[];

  @CreateDateColumn({ type: 'timestamp' })
  create_time?: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  update_time?: Date;

  @DeleteDateColumn({ type: 'timestamp' })
  delete_time?: Date;
}
