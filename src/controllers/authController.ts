import Router from '@koa/router';
import {
  checkStatus,
  login,
  logoutOfAccount,
  register,
  modifyPermission,
  updateToolVersion,
  logout,
} from '../services/authService';
import {
  modifyPermissionParams,
  userParams,
  logoutParams,
  toolVersion,
  responseData,
  checkDeviceParams,
  aesRsaParams,
} from '../constants/interface';
import { privateKeyA, publicKeyA } from '../constants/rsaKeyPairA';
import { privateKeyB, publicKeyB } from '../constants/rsaKeyPairB';
import { CODE_STATUS, AES_MODE } from '../constants/codeConst';
import { hybridDecrypt, hybridEncrypt } from '../utils/hybridEncrypt';

const router = new Router();

// 更新工具版本信息(内部接口)
router.post('/update_version/1.0.0', async (ctx) => {
  const { version, platform, force_update, update_description } = ctx.request
    .body as toolVersion;
  ctx.body = await updateToolVersion({
    version,
    platform,
    force_update,
    update_description,
  });
});

// 注册操作（内部接口）
router.post('/internal/register/1.0.0', async (ctx) => {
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

// 修改权限（内部接口）
router.post('/modify_permission/1.0.0', async (ctx) => {
  const { user_id, permission, userAccount } = ctx.request
    .body as modifyPermissionParams;
  ctx.body = await modifyPermission({ user_id, permission, userAccount });
});

// 登录操作（内部接口）
router.post('/internal/login/1.0.0', async (ctx) => {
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
router.post('/internal/check_device_status/1.0.0', async (ctx) => {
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
router.post('/internal/logout/1.0.0', async (ctx) => {
  const { token } = ctx.request.body as logoutParams;
  ctx.body = await logout({ token });
});

// 注销操作（内部接口）
router.post('/logout_of_account/1.0.0', async (ctx) => {
  const { user_id, userAccount } = ctx.request.body as modifyPermissionParams;
  ctx.body = await logoutOfAccount({ user_id, userAccount });
});

// 注册操作（外部接口）
router.post('/register/1.0.0', async (ctx) => {
  const { encryptedKey, iv, cipherText } = ctx.request.body as aesRsaParams;
  // 解密注册数据
  const { userAccount, password, bios_sn, system_sn, device_uuid } =
    hybridDecrypt({
      encryptedKey,
      iv,
      cipherText,
      privateKey: privateKeyA,
      aesMode: AES_MODE,
    }) as userParams;

  const result = await register({
    userAccount,
    password,
    bios_sn,
    system_sn,
    device_uuid,
  });
  ctx.body = Object.assign(result, { data: null });
});

// 登录操作（外部接口）
router.post('/login/1.0.0', async (ctx) => {
  const { encryptedKey, iv, cipherText } = ctx.request.body as aesRsaParams;
  // 解密注册数据
  const { userAccount, password, bios_sn, system_sn, device_uuid } =
    hybridDecrypt({
      encryptedKey,
      iv,
      cipherText,
      privateKey: privateKeyA,
      aesMode: AES_MODE,
    }) as userParams;
    
  const result: responseData = await login({
    userAccount,
    password,
    bios_sn,
    system_sn,
    device_uuid,
  });

  // 如果登录成功，需要将内容进行加密
  if (result.code === CODE_STATUS.SUCCESS && result.data) {
    result.data = hybridEncrypt({
      payload: result.data,
      aesMode: AES_MODE,
      publicKey: publicKeyB,
    });
  }
  ctx.body = result;
});

// 检查设备状态（外部接口）
router.post('/check_device_status/1.0.0', async (ctx) => {
  const { encryptedKey, iv, cipherText } = ctx.request.body as aesRsaParams;
  // 解密注册数据
  const { token, bios_sn, system_sn, device_uuid, platform, version } =
    hybridDecrypt({
      encryptedKey,
      iv,
      cipherText,
      privateKey: privateKeyA,
      aesMode: AES_MODE,
    }) as checkDeviceParams;

  const result: responseData = await checkStatus({
    token,
    bios_sn,
    system_sn,
    device_uuid,
    platform,
    version,
  });

  // 如果校验成功，需要将内容进行加密
  if (result.code === CODE_STATUS.SUCCESS && result.data) {
    result.data = hybridEncrypt({
      payload: result.data,
      aesMode: AES_MODE,
      publicKey: publicKeyB,
    });
  }
  ctx.body = result;
});

export { router };
