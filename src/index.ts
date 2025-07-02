import Koa from 'koa';
import koaBody from 'koa-body';
import { createConnection } from 'typeorm';
import { router as authRouter } from './controllers/authController';
import { Device } from './entities/Device';
import { User } from './entities/User';

const app = new Koa();

app.use(koaBody());

createConnection({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'sjdog_db',
  password: 'MK2XXSyKFswx5DLx',
  database: 'sjdog_db',
  entities: [User, Device],
  synchronize: true,
  logging: false,
})
  .then(() => {
    console.log('数据库连接成功');
  })
  .catch((error) => {
    console.log('数据库连接失败', error);
  });

// 全局捕获错误
app.use(async (ctx, next) => {
  try {
    await next();
  } catch (err: any) {
    // will only respond with JSON
    ctx.status = err.statusCode || err.status || 500;
    ctx.body = {
      success: false,
      message: err.message,
    };
  }
});

app.use(authRouter.routes());
app.use(authRouter.allowedMethods());

const port = 3000;
app.listen(port, () => {
  console.log(`服务器运行在 http://localhost:${port}`);
});
