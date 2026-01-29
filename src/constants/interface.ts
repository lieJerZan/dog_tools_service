// 工具版本信息结构
interface toolVersion {
  version: string; // 工具版本号
  platform: string; // 终端平台
  force_update: boolean; // 是否强制更新
  update_description: string; // 更新描述
  token?: string; // 登录token
}

// 加密数据结构
interface paramsEncrypt {
  encrypt_str: string; // 加密串
}

// aes和rsa加密参数结构
interface aesRsaParams {
  encryptedKey: string; // 加密密钥
  iv: string; // 加密向量
  cipherText: string; // 加密文本
}

// 用户参数结构
interface userParams {
  userAccount: string; // 用户账号
  password: string; // 密码
  bios_sn: string; // 主板序列号
  system_sn: string; // 系统序列号
  device_uuid: string; // 设备UUID
  platform?: string; // 终端平台
  timestamp?: string; // 时间戳
}

// 修改权限参数结构(权限、注销)
interface modifyPermissionParams {
  user_id?: string; // 用户ID
  permission?: boolean; // 权限
  platform?: string; // 终端平台
  userAccount: string; // 用户账号
  timestamp?: string; // 时间戳
  token?: string; // 登录token
}

// 修改用户密码
interface modifyPassword {
  userAccount: string; // 用户账号
  password: string; // 新密码
  timestamp?: string; // 时间戳
  token?: string; // 登录token
}

// 退出登录参数结构
interface logoutParams {
  token: string; // 登录token
  timestamp?: string; // 时间戳
}

// 检测设备参数结构
interface checkDeviceParams {
  token: string; // 登录token
  bios_sn: string; // 主板序列号
  system_sn: string; // 系统序列号
  device_uuid: string; // 设备UUID
  platform: string; // 终端平台
  version: string; // 工具版本号
  timestamp?: string; // 时间戳
}

// 返回值结构
interface responseData {
  code: number; // 状态码
  message: string; // 状态信息
  data?: any; // 返回数据
}

// 管理员信息参数
interface adminParams {
  userAccount: string; // 用户账号
  password: string; // 密码
}

// 设备信息参数
interface deviceParams {
  bios_sn: string; // 主板序列号
  system_sn: string; // 系统序列号
  device_uuid: string; // 设备UUID
  token?: string; // 登录token
}

export {
  userParams,
  paramsEncrypt,
  modifyPermissionParams,
  modifyPassword,
  toolVersion,
  responseData,
  checkDeviceParams,
  aesRsaParams,
  logoutParams,
  adminParams,
  deviceParams,
};
