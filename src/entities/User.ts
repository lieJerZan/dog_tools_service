import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Device } from './Device';

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    username: string;

    @Column()
    password: string;

    @OneToMany(() => Device, device => device.user)
    devices: Device[];

    @CreateDateColumn({ type: 'timestamp' })
    create_time?: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    update_time?: Date;

    @DeleteDateColumn({ type: 'timestamp' })
    delete_time?: Date;
}