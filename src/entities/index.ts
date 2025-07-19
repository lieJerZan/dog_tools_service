import { DataSource } from 'typeorm';
import { Device } from './Device';
import { User } from './User';
import { Token } from './Token';
import { AppVersion } from './AppVersion';
import { AdminUser } from './AdminUser';
import { AdminToken } from './AdminToken';

// 创建 DataSource 实例
export const AppDataSource = new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'dog_tools_db',
  password: 'JhkD2iPt8pEcNptc',
  database: 'dog_tools_db',
  entities: [User, Device, Token, AppVersion, AdminUser, AdminToken],
  synchronize: true,
  logging: false,
});
