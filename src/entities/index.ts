import { DataSource } from 'typeorm';
import { Device } from './Device';
import { User } from './User';

// 创建 DataSource 实例
export const AppDataSource = new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'sjdog_db',
  password: 'MK2XXSyKFswx5DLx',
  database: 'sjdog_db',
  entities: [User, Device],
  synchronize: true,
  logging: false,
});