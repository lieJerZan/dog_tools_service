import Router from '@koa/router';
import { checkStatus, login, register, logout } from '../services/authService';
import {
  userParams,
  logoutParams,
  checkDeviceParams,
} from '../constants/interface';

const adminAuthRouter = new Router();

// 注册操作（内部接口）
adminAuthRouter.post('/internal/register/1.0.0', async (ctx) => {
  const { userAccount, password, bios_sn, system_sn, device_uuid, platform } =
    ctx.request.body as userParams;

  ctx.body = await register({
    userAccount,
    password,
    bios_sn,
    system_sn,
    device_uuid,
    platform,
  });
});

// 登录操作（内部接口）
adminAuthRouter.post('/internal/login/1.0.0', async (ctx) => {
  const { userAccount, password, bios_sn, system_sn, device_uuid, platform } =
    ctx.request.body as userParams;
  ctx.body = await login({
    userAccount,
    password,
    bios_sn,
    system_sn,
    device_uuid,
    platform,
  });
});

// 检查设备状态（内部接口）
adminAuthRouter.post('/internal/check_device_status/1.0.0', async (ctx) => {
  const { token, bios_sn, system_sn, device_uuid, platform, version } = ctx
    .request.body as checkDeviceParams;
  ctx.body = await checkStatus({
    token,
    bios_sn,
    system_sn,
    device_uuid,
    platform,
    version,
  });
});

// 退出登录（内部接口）
adminAuthRouter.post('/internal/logout/1.0.0', async (ctx) => {
  const { token } = ctx.request.body as logoutParams;
  ctx.body = await logout({ token });
});

export { adminAuthRouter };
