import 'reflect-metadata';
import Koa from 'koa';
import koaBody from 'koa-body';
import { router as authRouter } from './controllers/authController';
import { AppDataSource } from './entities'

const app = new Koa();

// 注册路由中间件
app.use(koaBody());

// 全局捕获错误（放在连接之前也可以）
app.use(async (ctx, next) => {
  try {
    await next();
  } catch (err: any) {
    ctx.status = err.statusCode || err.status || 500;
    ctx.body = {
      success: false,
      message: err.message,
    };
  }
});

AppDataSource.initialize()
  .then(() => {
    console.log('数据库连接成功');
    // 挂载路由
    app.use(authRouter.routes());
    app.use(authRouter.allowedMethods());

    const port = 3000;
    app.listen(port, () => {
      console.log(`服务器运行在 http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.log('数据库连接失败', error);
  });
