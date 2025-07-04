import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Device } from './Device';
import { Token } from './Token';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number; // 主键，自增，内部关联用

  @Column({
    type: 'varchar',
    // unique: true,
    nullable: false,
    default: () => 'UUID()',
  })
  user_id: string; // UUID，业务传参用

  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

  @Column({default: false})
  permission: boolean;

  @OneToMany(() => Device, (device) => device.user)
  devices: Device[];

  @OneToMany(() => Token, (token) => token.user)
  tokens: Token[];

  @CreateDateColumn({ type: 'timestamp' })
  create_time?: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  update_time?: Date;

  @DeleteDateColumn({ type: 'timestamp' })
  delete_time?: Date;

  @BeforeInsert()
  generateUUID() {
    if (!this.user_id) {
      this.user_id = uuidv4();
    }
  }
}
