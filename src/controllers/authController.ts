import Router from '@koa/router';
import { checkStatus, login, logout, register } from '../services/authService';

const router = new Router();

router.post('/register', async (ctx) => {
  const { username, password, adminPassword } = ctx.request.body as {
    username: string;
    password: string;
    adminPassword?: string;
  };
  if (!username || !password) {
    ctx.body = { success: false, message: '用户名或密码不能为空' };
    return;
  }

  if (adminPassword !== 'qHN8qHKg') {
    ctx.body = { success: false, message: '管理员密码错误' };
    return;
  }

  const result = await register(username, password);
  ctx.body = {
    success: true,
    message: '注册成功',
    data: result,
  };
});

router.post('/login', async (ctx) => {
  const { username, password, bios_sn, system_sn, device_uuid } = ctx.request
    .body as {
    username: string;
    password: string;
    bios_sn: string;
    system_sn: string;
    device_uuid: string;
  };
  if (!username || !password) {
    ctx.body = { success: false, message: '用户名或密码不能为空' };
    return;
  }

  if (!bios_sn || !system_sn || !device_uuid) {
    ctx.body = { success: false, message: '设备元数据非法' };
    return;
  }

  const result = await login(
    username,
    password,
    bios_sn,
    system_sn,
    device_uuid
  );
  ctx.body = {
    success: true,
    message: '登录成功',
    data: result,
  };
});

router.post('/check-status', async (ctx) => {
  const { payload } = ctx.request.body as { payload: string };
  if (!payload) {
    ctx.body = { success: false, message: '无效的请求' };
    return;
  }

  const newPayload = await checkStatus(payload);
  ctx.body = {
    success: true,
    message: '设备状态正常',
    data: newPayload,
  };
});

router.post('/logout', async (ctx) => {
  const { payload } = ctx.request.body as { payload: string };
  if (!payload) {
    ctx.body = { success: false, message: '无效的请求' };
    return;
  }

  await logout(payload);
  ctx.body = {
    success: true,
    message: '登出成功',
  };
});

export { router };
