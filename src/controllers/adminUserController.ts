import {
  adminRegister,
  adminLogin,
  adminLogout,
  adminDeleteAccount,
  getUserInfoByDevice,
  logoutOfAccount,
  modifyPermission,
  updateToolVersion,
  modifyPasswordHandle,
} from '../services/adminService';
import { checkAdminToken } from '../services/commonService';
import Router from '@koa/router';
import {
  modifyPermissionParams,
  modifyPassword,
  toolVersion,
  adminParams,
  deviceParams,
} from '../constants/interface';
import { CODE_STATUS } from '../constants/codeConst';

const adminUserRouter = new Router();
const prefix = '/admin_api';

// 更新工具版本信息
adminUserRouter.post(`${prefix}/update_version/1.0.0`, async (ctx) => {
  const { version, platform, force_update, update_description, token } = ctx
    .request.body as toolVersion;
  const tokenResult = await checkAdminToken(token);
  if (tokenResult.code !== CODE_STATUS.SUCCESS) {
    ctx.body = tokenResult;
    return;
  }
  ctx.body = await updateToolVersion({
    version,
    platform,
    force_update,
    update_description,
  });
});

// 修改指定用户权限
adminUserRouter.post(`${prefix}/modify_permission/1.0.0`, async (ctx) => {
  const { user_id, permission, userAccount, token } = ctx.request
    .body as modifyPermissionParams;
  const tokenResult = await checkAdminToken(token);
  if (tokenResult.code !== CODE_STATUS.SUCCESS) {
    ctx.body = tokenResult;
    return;
  }
  ctx.body = await modifyPermission({ user_id, permission, userAccount });
});

// 修改指定用户密码
adminUserRouter.post(`${prefix}/modify_password/1.0.0`, async (ctx) => {
  const { userAccount, password, token } = ctx.request
    .body as modifyPassword;
  const tokenResult = await checkAdminToken(token);
  if (tokenResult.code !== CODE_STATUS.SUCCESS) {
    ctx.body = tokenResult;
    return;
  }
  ctx.body = await modifyPasswordHandle({ userAccount, password });
});

// 注销指定用户操作
adminUserRouter.post(`${prefix}/logout_of_account/1.0.0`, async (ctx) => {
  const { user_id, userAccount, token } = ctx.request
    .body as modifyPermissionParams;
  const tokenResult = await checkAdminToken(token);
  if (tokenResult.code !== CODE_STATUS.SUCCESS) {
    ctx.body = tokenResult;
    return;
  }
  ctx.body = await logoutOfAccount({ user_id, userAccount });
});

// 注册管理员账号
adminUserRouter.post(`${prefix}/register/1.0.0`, async (ctx) => {
  const { userAccount, password } = ctx.request.body as adminParams;
  ctx.body = await adminRegister({ userAccount, password });
});

// 管理员登录
adminUserRouter.post(`${prefix}/login/1.0.0`, async (ctx) => {
  const { userAccount, password } = ctx.request.body as adminParams;
  ctx.body = await adminLogin({ userAccount, password });
});

// 管理员退出登录
adminUserRouter.post(`${prefix}/logout/1.0.0`, async (ctx) => {
  const { token } = ctx.request.body as { token: string };
  ctx.body = await adminLogout({ token });
});

// 删除管理员账号
adminUserRouter.post(`${prefix}/delete_account/1.0.0`, async (ctx) => {
  const { userAccount, token } = ctx.request.body as {
    userAccount: string;
    token: string;
  };
  const tokenResult = await checkAdminToken(token);
  if (tokenResult.code !== CODE_STATUS.SUCCESS) {
    ctx.body = tokenResult;
    return;
  }
  ctx.body = await adminDeleteAccount({ userAccount });
});

// 根据设备信息查询用户信息
adminUserRouter.post(`${prefix}/get_user_info_by_device/1.0.0`, async (ctx) => {
  const { bios_sn, system_sn, device_uuid, token } = ctx.request
    .body as deviceParams;
  const tokenResult = await checkAdminToken(token);
  if (tokenResult.code !== CODE_STATUS.SUCCESS) {
    ctx.body = tokenResult;
    return;
  }
  ctx.body = await getUserInfoByDevice({ bios_sn, system_sn, device_uuid });
});

export { adminUserRouter };
