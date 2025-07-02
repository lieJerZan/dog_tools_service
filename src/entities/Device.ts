import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './User';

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

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  last_login_time?: Date;

  @ManyToOne(() => User, (user) => user.devices)
  user: User;

  @CreateDateColumn({ type: 'timestamp' })
  create_time?: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  update_time?: Date;

  @DeleteDateColumn({ type: 'timestamp' })
  delete_time?: Date;
}
