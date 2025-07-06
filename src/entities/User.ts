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
    unique: true,
    nullable: false,
  })
  user_id: string; // UUID，业务传参用

  @Column({ unique: true })
  userAccount: string; // 账号，唯一

  @Column()
  password: string; // 密码

  @Column({ default: false })
  permission: boolean; // 是否有权限

  @Column({ type: 'timestamp', nullable: true })
  trial_time?: Date; // 试用时间，可手动设置，默认 null

  @OneToMany(() => Device, (device) => device.user)
  devices: Device[]; // 设备

  @OneToMany(() => Token, (token) => token.user)
  tokens: Token[]; // token

  @CreateDateColumn({ type: 'timestamp' })
  create_time?: Date; // 创建时间

  @UpdateDateColumn({ type: 'timestamp' })
  update_time?: Date; // 更新时间

  @DeleteDateColumn({ type: 'timestamp' })
  delete_time?: Date; // 删除时间

  @BeforeInsert() // 插入前生成UUID
  generateUUID() {
    if (!this.user_id) {
      this.user_id = uuidv4();
    }
  }
}
