import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class AppVersion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  platform: string; // 比如 'android', 'ios', 'web'

  @Column()
  version: string; // 比如 '1.2.3'

  @Column({ default: false })
  force_update: boolean;

  @Column({ nullable: true })
  update_description: string;

  @CreateDateColumn({ type: 'timestamp' })
  create_time: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  update_time: Date;
}
