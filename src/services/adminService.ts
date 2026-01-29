import * as bcrypt from 'bcryptjs';
import { AppDataSource } from '../entities/index';
import { AdminUser } from '../entities/AdminUser';
import { AdminToken } from '../entities/AdminToken';
import { User } from '../entities/User';
import { Device } from '../entities/Device';
import { Token } from '../entities/Token';
import { AppVersion } from '../entities/AppVersion';
import { v4 as uuidv4 } from 'uuid';
import { CODE_STATUS } from '../constants/codeConst';
import { modifyPermissionParams, toolVersion, modifyPassword } from '../constants/interface';
import { errorHandler } from '../utils/index';

const saltRounds = 10; // 加密盐

// 更新工具版本信息
export const updateToolVersion = async ({
  version,
  platform = 'tools',
  force_update,
  update_description,
}: toolVersion) => {
  try {
    // 参数校验，版本号不能为空
    if (!version || !update_description) {
      return {
        code: CODE_STATUS.PARAM_ERROR_TOOLS_ERR,
        message: '工具版本号或描述不能为空',
        data: null,
      };
    }

    const appVersionRepository = AppDataSource.getRepository(AppVersion); // 实例化AppVersion实体
    // 判断版本信息是否重复了
    const existingAppVersion = await appVersionRepository.findOne({
      where: {
        version,
        platform,
      },
    });
    if (existingAppVersion) {
      return {
        code: CODE_STATUS.PARAM_ERROR_TOOLS_REPEAT,
        message: '当前平台工具版本信息已存在',
        data: null,
      };
    }
    // 写入数据库
    const newAppVersion = appVersionRepository.create({
      version,
      platform,
      force_update,
      update_description,
    });
    await appVersionRepository.save(newAppVersion);
    return {
      code: CODE_STATUS.SUCCESS,
      message: '更新工具版本信息成功',
      data: {
        version,
        platform,
        force_update,
        update_description,
      },
    };
  } catch (error) {
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `更新工具版本信息失败: ${errorHandler(error)}`,
      data: null,
    };
  }
};

// 修改用户使用权限
export const modifyPermission = async ({
  user_id,
  permission,
  userAccount,
}: modifyPermissionParams) => {
  try {
    // 用户id和用户账号都为空了
    if (!user_id && !userAccount) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '用户ID或用户账号不能都为空',
      };
    }

    // 权限参数错误，需要为boolean类型
    if (typeof permission !== 'boolean') {
      return { code: CODE_STATUS.PARAM_ERROR, message: '权限参数错误' };
    }

    const userRepository = AppDataSource.getRepository(User); // 实例化User实体
    // 通过user_id或userAccount查找用户
    const existingUser = await userRepository.findOne({
      where: [{ user_id }, { userAccount }],
    });

    // 用户不存在
    if (!existingUser) {
      return {
        code: CODE_STATUS.PARAM_ERROR_USER_NOT_EXIST,
        message: '用户不存在',
        data: null,
      };
    }
    // 修改该用户权限内容
    existingUser.permission = permission;
    await userRepository.save(existingUser);
    return {
      code: CODE_STATUS.SUCCESS,
      message: '修改权限成功',
      data: null,
    };
  } catch (error) {
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `修改权限失败: ${errorHandler(error)}`,
      data: null,
    };
  }
};

// 注销账户
export async function logoutOfAccount({
  user_id,
  userAccount,
}: modifyPermissionParams) {
  try {
    // 用户id和用户账号都为空了
    if (!user_id && !userAccount) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '用户ID或用户账号不能都为空',
      };
    }

    const userRepository = AppDataSource.getRepository(User); // 实例化User实体
    // 通过user_id或userAccount查找用户
    const existingUser = await userRepository.findOne({
      where: [{ user_id }, { userAccount }],
    });

    // 用户不存在
    if (!existingUser) {
      return {
        code: CODE_STATUS.PARAM_ERROR_USER_NOT_EXIST,
        message: '用户不存在',
        data: null,
      };
    }
    // 删除该用户所有token
    const tokenRepository = AppDataSource.getRepository(Token); // 实例化Token实体
    const tokens = await tokenRepository.find({
      where: {
        user: { id: existingUser.id },
      },
    });
    await tokenRepository.remove(tokens);
    // 删除该用户所有设备
    const deviceRepository = AppDataSource.getRepository(Device); // 实例化Device实体
    const devices = await deviceRepository.find({
      where: {
        user: { id: existingUser.id },
      },
    });
    await deviceRepository.remove(devices);
    // 删除该用户
    await userRepository.remove(existingUser);
    return {
      code: CODE_STATUS.SUCCESS,
      message: '注销成功',
      data: null,
    };
  } catch (error) {
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `注销失败: ${errorHandler(error)}`,
      data: null,
    };
  }
}

// 修改用户密码
export const modifyPasswordHandle = async ({
  userAccount,
  password,
}: modifyPassword) => {
  try {
    // 用户账号或密码为空
    if (!userAccount || !password) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '用户账号或密码不能为空',
        data: null,
      };
    }
    // 实例化User实体
    const userRepository = AppDataSource.getRepository(User);
    // 通过userAccount查找用户
    const existingUser = await userRepository.findOne({
      where: {
        userAccount,
      },
    });
    // 用户不存在
    if (!existingUser) {
      return {
        code: CODE_STATUS.PARAM_ERROR_USER_NOT_EXIST,
        message: '用户不存在',
        data: null,
      };
    }
    // 更新用户密码
    existingUser.password = await bcrypt.hash(password, saltRounds);
    await userRepository.save(existingUser);
    return {
      code: CODE_STATUS.SUCCESS,
      message: '修改密码成功',
      data: null,
    };
  } catch (error) {
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `修改密码失败: ${errorHandler(error)}`,
      data: null,
    };
  }
}

// 管理员注册
export const adminRegister = async ({
  userAccount,
  password,
}: {
  userAccount: string;
  password: string;
}) => {
  try {
    // 用户账号或密码为空
    if (!userAccount || !password) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '用户账号或密码不能为空',
        data: null,
      };
    }

    // 账号密码长度校验
    if (
      userAccount.length > 15 ||
      userAccount.length < 5 ||
      password.length > 15 ||
      password.length < 5
    ) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '用户名或密码长度需要在5-15位之间',
      };
    }
    // 实例化AdminUser实体
    const adminUserRepository = AppDataSource.getRepository(AdminUser);
    // 校验用户是否存在
    const existingAdminUser = await adminUserRepository.findOne({
      where: {
        userAccount,
      },
    });

    if (existingAdminUser) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '管理员用户已存在',
        data: null,
      };
    }

    // 生成b_user_id
    const b_user_id = 'b_u_' + uuidv4();
    // 实例化User实体
    // 如果不存在，则创建管理员用户
    const newAdminUser = adminUserRepository.create({
      userAccount,
      b_user_id,
      password: await bcrypt.hash(password, saltRounds),
    });
    await adminUserRepository.save(newAdminUser);
    return {
      code: CODE_STATUS.SUCCESS,
      message: '注册成功',
      data: {
        userAccount,
        password,
        b_user_id,
      },
    };
  } catch (error) {
    // 报错了，返回系统错误
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `注册失败: ${errorHandler(error)}`,
      data: null,
    };
  }
};

// 管理员登录
export const adminLogin = async ({
  userAccount,
  password,
}: {
  userAccount: string;
  password: string;
}) => {
  try {
    // 用户账号或密码为空
    if (!userAccount || !password) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '用户账号或密码不能为空',
        data: null,
      };
    }

    // 账号密码长度校验
    if (
      userAccount.length > 15 ||
      userAccount.length < 5 ||
      password.length > 15 ||
      password.length < 5
    ) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '管理员账号或密码错误',
      };
    }

    // 实例化AdminUser实体
    const adminUserRepository = AppDataSource.getRepository(AdminUser);
    // 校验用户是否存在
    const existingAdminUser = await adminUserRepository.findOne({
      where: {
        userAccount,
      },
    });
    if (!existingAdminUser) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '管理员账号或密码错误',
        data: null,
      };
    }
    // 校验密码是否正确
    const isMatch = await bcrypt.compare(password, existingAdminUser.password);
    if (!isMatch) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '管理员账号或密码错误',
        data: null,
      };
    }
    // 校验token是否存在，并移除之前token
    const adminTokenRepository = AppDataSource.getRepository(AdminToken);
    const existingAdminToken = await adminTokenRepository.findOne({
      where: {
        adminUser: { id: existingAdminUser.id },
      },
    });
    if (existingAdminToken) {
      await adminTokenRepository.remove(existingAdminToken);
    }
    // 都校验通过了，生成token
    const token = 'b_token_' + uuidv4();
    // 写入数据库
    const expire_time = new Date(Date.now() + 60 * 60 * 12 * 1000); // 12小时过期
    const last_login_time = new Date();
    const newAdminToken = adminTokenRepository.create({
      token,
      expire_time,
      last_login_time,
      adminUser: existingAdminUser,
    });
    await adminTokenRepository.save(newAdminToken);
    return {
      code: CODE_STATUS.SUCCESS,
      message: '登录成功',
      data: {
        token,
        expire_time: expire_time.getTime(),
        last_login_time: last_login_time.getTime(),
        userAccount,
        password,
      },
    };
  } catch (error) {
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `登录失败: ${errorHandler(error)}`,
      data: null,
    };
  }
};

// 管理员退出登录
export const adminLogout = async ({ token }: { token: string }) => {
  try {
    // token不能为空
    if (!token) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '参数不能为空',
        data: null,
      };
    }

    // 实例化AdminToken实体
    const adminTokenRepository = AppDataSource.getRepository(AdminToken);
    // 通过token查找token
    const existingAdminToken = await adminTokenRepository.findOne({
      where: {
        token,
      },
      relations: ['adminUser'],
    });
    if (!existingAdminToken) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '管理员尚未登录',
        data: null,
      };
    }
    const userAccount = existingAdminToken.adminUser.userAccount;
    // 删除token
    await adminTokenRepository.remove(existingAdminToken);
    return {
      code: CODE_STATUS.SUCCESS,
      message: '退出登录成功',
      data: {
        token,
        userAccount,
      },
    };
  } catch (error) {
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `退出登录失败: ${errorHandler(error)}`,
      data: null,
    };
  }
};

// 注销管理员账户
export const adminDeleteAccount = async ({
  userAccount,
}: {
  userAccount: string;
}) => {
  try {
    // 用户账号不能为空
    if (!userAccount) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '用户账号不能为空',
        data: null,
      };
    }

    // 实例化AdminUser实体
    const adminUserRepository = AppDataSource.getRepository(AdminUser);
    // 通过userAccount查找用户
    const existingAdminUser = await adminUserRepository.findOne({
      where: {
        userAccount,
      },
    });
    if (!existingAdminUser) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '管理员用户不存在',
        data: null,
      };
    }
    // 删除该用户所有token
    const adminTokenRepository = AppDataSource.getRepository(AdminToken); // 实例化AdminToken实体
    const tokens = await adminTokenRepository.find({
      where: {
        adminUser: { id: existingAdminUser.id },
      },
    });
    await adminTokenRepository.remove(tokens);
    // 删除用户
    await adminUserRepository.remove(existingAdminUser);
    return {
      code: CODE_STATUS.SUCCESS,
      message: '注销管理员账户成功',
      data: {
        userAccount,
      },
    };
  } catch (error) {
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `注销管理员账户失败: ${errorHandler(error)}`,
      data: null,
    };
  }
};

// 根据用户设备信息查询用户信息
export const getUserInfoByDevice = async ({
  bios_sn,
  system_sn,
  device_uuid,
}: {
  bios_sn: string;
  system_sn: string;
  device_uuid: string;
}) => {
  try {
    // 设备不能全部为空
    if (!bios_sn && !system_sn && !device_uuid) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '设备信息不能为空',
        data: null,
      };
    }
    // 收集非空字段
    const conditions = [];
    if (bios_sn) {
      conditions.push({ bios_sn });
    }
    if (system_sn) {
      conditions.push({ system_sn });
    }
    if (device_uuid) {
      conditions.push({ device_uuid });
    }
    // 获取conditions匹配到的用户信息合集
    // 查找设备，同时取出用户信息
    const devices = await AppDataSource.getRepository(Device).find({
      where: conditions,
      relations: ['user'],
    });
    // 如果没有匹配到设备，则返回空
    if (devices.length === 0) {
      return {
        code: CODE_STATUS.PARAM_ERROR,
        message: '不存在该设备信息的用户',
        data: null,
      };
    }
    // 遍历获取用户信息
    const userInfos = devices.map((device) => ({
      user_id: device.user.user_id,
      userAccount: device.user.userAccount,
      permission: device.user.permission,
      bios_sn: device.bios_sn,
      system_sn: device.system_sn,
      device_uuid: device.device_uuid,
    }));
    return {
      code: CODE_STATUS.SUCCESS,
      message: '查询成功',
      data: userInfos,
    };
  } catch (error) {
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `查询用户信息失败: ${errorHandler(error)}`,
      data: null,
    };
  }
};
