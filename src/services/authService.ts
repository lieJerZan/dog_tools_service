import * as bcrypt from 'bcryptjs';
import { AppDataSource } from '../entities';
import { User } from '../entities/User';
import { Device } from '../entities/Device';
import { Token } from '../entities/Token';
import { AppVersion } from '../entities/AppVersion';
import { v4 as uuidv4 } from 'uuid';
import {
  CODE_STATUS,
  DEVICE_LIMIT,
  USER_LOGIN_EXPIRE_TIME,
  TRIAL_TIME,
} from '../constants/codeConst';
import {
  modifyPermissionParams,
  userParams,
  toolVersion,
  checkDeviceParams,
  logoutParams,
} from '../constants/interface';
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

// 注册函数
export const register = async ({
  userAccount,
  password,
  bios_sn,
  system_sn,
  device_uuid,
  platform = 'tools',
}: userParams) => {
  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // 1. 参数校验
    if (!userAccount || !password) {
      return {
        code: CODE_STATUS.PARAM_ERROR_USER,
        message: '用户名或密码不能为空',
      };
    }

    if (!bios_sn && !system_sn && !device_uuid) {
      return {
        code: CODE_STATUS.PARAM_ERROR_DEVICE,
        message: '设备元数据都为空',
        data: null,
      };
    }

    const userRepository = queryRunner.manager.getRepository(User);
    const deviceRepository = queryRunner.manager.getRepository(Device);

    // 2. 检查用户是否已存在
    const existingUser = await userRepository.findOne({ where: { userAccount } });
    if (existingUser) {
      await queryRunner.rollbackTransaction();
      return {
        code: CODE_STATUS.PARAM_ERROR_USER_EXIST,
        message: '用户名已存在',
        data: null,
      };
    }

    // 3. 检查设备是否已注册
    const existingDevice = await deviceRepository.findOne({
      where: { bios_sn, system_sn, device_uuid },
    });
    if (existingDevice) {
      await queryRunner.rollbackTransaction();
      return {
        code: CODE_STATUS.PARAM_ERROR_DEVICE,
        message: '用户设备已注册',
        data: null,
      };
    }

    // 4. 创建用户
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const user_id = `u_${uuidv4()}`;
    const newUser = userRepository.create({
      userAccount,
      password: hashedPassword,
      user_id,
      permission: false,
    });
    await userRepository.save(newUser);

    // 5. 创建设备
    const newDevice = deviceRepository.create({
      bios_sn,
      system_sn,
      device_uuid,
      user: newUser, // 假设设备实体中有 @ManyToOne(() => User)
    });
    await deviceRepository.save(newDevice);

    // 6. 所有成功，提交事务
    await queryRunner.commitTransaction();
    
    return {
      code: CODE_STATUS.SUCCESS,
      message: '注册成功',
      data: {
        userAccount,
        permission: false,
        bios_sn,
        system_sn,
        device_uuid,
        platform,
      },
    };
  } catch (error) {
    // 出错时回滚事务
    await queryRunner.rollbackTransaction();
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `注册失败: ${errorHandler(error)}`,
      data: null,
    };
  } finally {
    // 释放连接资源
    await queryRunner.release();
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

// 登录函数
export const login = async ({
  userAccount,
  password,
  bios_sn,
  system_sn,
  device_uuid,
  platform = 'tools',
}: userParams) => {
  try {
    // 参数校验，用户名和密码不能为空
    if (!userAccount || !password) {
      return {
        code: CODE_STATUS.PARAM_ERROR_USER,
        message: '用户名或密码不能为空',
      };
    }

    // 设备元数据有误
    if (!bios_sn && !system_sn && !device_uuid) {
      return {
        code: CODE_STATUS.PARAM_ERROR_DEVICE,
        message: '设备元数据都为空',
        data: null,
      };
    }

    const userRepository = AppDataSource.getRepository(User); // 实例化User实体
    const tokenRepository = AppDataSource.getRepository(Token); // 实例化Token实体
    const user = await userRepository.findOne({
      where: {
        userAccount,
      },
      relations: ['devices'],
    });

    // 用户不存在
    if (!user) {
      return {
        code: CODE_STATUS.PARAM_ERROR_USER_NOT_EXIST,
        message: '账号或密码错误',
        data: null,
      };
    }

    // 用户登录密码校验
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return {
        code: CODE_STATUS.PARAM_ERROR_USER_PASSWORD,
        message: '账号或密码错误',
        data: null,
      };
    }

    // 检索到用户后，检查信息是否在列表里
    let device: Device | null | undefined = user.devices.find(
      (device) =>
        device.bios_sn === bios_sn &&
        device.system_sn === system_sn &&
        device.device_uuid === device_uuid
    );

    // 设备不存在
    if (!device) {
      // 先判断devices数量，如果超过限制数量，不允许登录
      if (user.devices.length >= DEVICE_LIMIT) {
        return {
          code: CODE_STATUS.PARAM_ERROR_DEVICE_LIMIT,
          message: `可登录设备数量为${DEVICE_LIMIT}个，已达上限`,
          data: null,
        };
      } else {
        const deviceRepository = AppDataSource.getRepository(Device); // 实例化Device实体
        // 判断设备是否已经存在数据库了
        const existingDevice = await deviceRepository.findOne({
          where: {
            bios_sn,
            system_sn,
            device_uuid,
          },
        });
        if (existingDevice) {
          // 证明其他用户已经绑定该设备，就不能在当前设备登录了
          return {
            code: CODE_STATUS.PARAM_ERROR_DEVICE,
            message: '该设备已被其他用户绑定',
            data: null,
          };
        }
    
        const newDevice = deviceRepository.create({
          bios_sn,
          system_sn,
          device_uuid,
          user: user, // 关联用户
        });
        await deviceRepository.save(newDevice);
        // 重新获取一次设备实例
        device = await deviceRepository.findOneBy({
          bios_sn,
          system_sn,
          device_uuid,
        });
        if (!device) {
          return {
            code: CODE_STATUS.PARAM_ERROR_DEVICE,
            message: '设备信息错误，无法生成 token',
            data: null,
          };
        }
      }
    } else {
      // 设备存在，是否存在token
      const existingToken = await tokenRepository.findOne({
        where: {
          user: { id: user.id },
          device: { id: device?.id }, // device 可能为 undefined，需判空
        },
      });
      // 存在token，则删掉token
      if (existingToken) {
        await tokenRepository.remove(existingToken);
      }
    }
    // 生成token并关联用户和设备
    const token = uuidv4();
    const expire_time = new Date(Date.now() + USER_LOGIN_EXPIRE_TIME * 1000); // 设置过期时间
    const newToken = tokenRepository.create({
      token,
      user,
      device,
      expire_time,
      last_login_time: new Date(Date.now()), // 记录登录时间
    });
    await tokenRepository.save(newToken);

    // 如果当前用户没有试用时间&&没有权益，新增一个试用时间
    if (!user.trial_time && !user.permission) {
      user.trial_time = new Date(Date.now() + TRIAL_TIME * 1000); // 设置试用时间
      await userRepository.save(user);
    }

    // 获取当前平台最新的版本信息
    const appVersionRepository = AppDataSource.getRepository(AppVersion); // 实例化AppVersion实体
    const appVersion = (await appVersionRepository.findOne({
      where: {
        platform,
      },
      order: {
        create_time: 'DESC',
      },
    })) || { version: '1.0.0' };
    return {
      code: CODE_STATUS.SUCCESS,
      message: '登录成功',
      data: {
        platform,
        version: appVersion.version,
        token,
        expire_time: newToken.expire_time.getTime(),
        permission: user.permission,
        trial_time: user.trial_time?.getTime() || 0,
        bios_sn,
        system_sn,
        device_uuid,
        timestamp: new Date().getTime(),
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

// 检测设备状态
export async function checkStatus({
  token,
  bios_sn,
  system_sn,
  device_uuid,
  platform = 'tools',
  version,
}: checkDeviceParams) {
  try {
    // token参数不能为空
    if (!token) {
      return {
        code: CODE_STATUS.PARAM_ERROR_TOKEN,
        message: '无登录信息，请登录',
        data: null,
      };
    }

    // 设备元数据有误
    if (!bios_sn && !system_sn && !device_uuid) {
      return {
        code: CODE_STATUS.PARAM_ERROR_DEVICE,
        message: '设备元数据都为空',
        data: null,
      };
    }

    // 版本号不能为空
    if (!version) {
      return {
        code: CODE_STATUS.PARAM_ERROR_TOOLS_ERR,
        message: '工具版本号不能为空',
        data: null,
      };
    }

    // 获取工具版本信息，验证盘本号是否一致
    const appVersionRepository = AppDataSource.getRepository(AppVersion); // 实例化AppVersion实体
    const appVersion = (await appVersionRepository.findOne({
      where: {
        platform,
      },
      order: {
        create_time: 'DESC',
      },
    })) || { version: '1.0.0', force_update: true };
    // 版本号不匹配且强制更新
    if (version !== appVersion.version && appVersion.force_update) {
      return {
        code: CODE_STATUS.PARAM_ERROR_TOOLS_ERR,
        message: '版本号不匹配，请联系管理员更新工具使用',
        data: null,
      };
    }

    // 通过token获取用户信息
    const tokenRepository = AppDataSource.getRepository(Token); // 实例化Token实体
    const tokenEntity = await tokenRepository.findOne({
      where: {
        token,
      },
      relations: ['user', 'device'],
    });

    // token不存在
    if (!tokenEntity) {
      return {
        code: CODE_STATUS.PARAM_ERROR_TOKEN_NOT_EXIST,
        message: '登录信息过期，请重新登录',
        data: null,
      };
    }

    // 设备信息不匹配
    if (
      tokenEntity.device.bios_sn !== bios_sn ||
      tokenEntity.device.system_sn !== system_sn ||
      tokenEntity.device.device_uuid !== device_uuid
    ) {
      return {
        code: CODE_STATUS.PARAM_ERROR_DEVICE,
        message: '设备信息不匹配，请使用注册设备登录',
        data: null,
      };
    }

    // 如果没有权益，判断试用时间是否过了
    if (!tokenEntity.user.permission && tokenEntity.user.trial_time) {
      const currentTime = new Date().getTime();
      const timeDifference =
        currentTime - tokenEntity.user.trial_time.getTime();
      if (timeDifference > TRIAL_TIME * 1000) {
        return {
          code: CODE_STATUS.PARAM_ERROR_TRIAL_EXPIRE,
          message: '试用时间已过，请联系管理员购买正版使用',
          data: null,
        };
      }
    }

    // token过期
    const currentTime = new Date().getTime();
    const timeDifference = currentTime - tokenEntity.expire_time.getTime();
    if (timeDifference > USER_LOGIN_EXPIRE_TIME * 1000) {
      return {
        code: CODE_STATUS.PARAM_ERROR_TOKEN_EXPIRE,
        message: '登录信息已过期，请重新登录',
        data: null,
      };
    }

    // 验证通过，更新token的过期时间
    tokenEntity.expire_time = new Date(
      Date.now() + USER_LOGIN_EXPIRE_TIME * 1000
    ); // 设置过期时间
    await tokenRepository.save(tokenEntity);

    // 返回用户信息
    return {
      code: CODE_STATUS.SUCCESS,
      message: '设备状态正常',
      data: {
        userAccount: tokenEntity.user.userAccount,
        permission: tokenEntity.user.permission,
        trial_time: tokenEntity.user.trial_time,
        token: tokenEntity.token,
        expire_time: tokenEntity.expire_time.getTime,
        bios_sn: tokenEntity.device.bios_sn,
        system_sn: tokenEntity.device.system_sn,
        device_uuid: tokenEntity.device.device_uuid,
        platform,
        version,
        timestamp: new Date().getTime(),
      },
    };
  } catch (error) {
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `检测设备状态失败: ${errorHandler(error)}`,
      data: null,
    };
  }
}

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

// 退出登录（删除token）
export async function logout({ token }: logoutParams) {
  try {
    // token参数不能为空
    if (!token) {
      return {
        code: CODE_STATUS.PARAM_ERROR_TOKEN,
        message: '无登录信息，操作失败，请登录',
        data: null,
      };
    }
    const tokenRepository = AppDataSource.getRepository(Token); // 实例化Token实体
    const tokenEntity = await tokenRepository.findOne({
      where: {
        token,
      },
    });

    // token不存在
    if (!tokenEntity) {
      return {
        code: CODE_STATUS.PARAM_ERROR_TOKEN_NOT_EXIST,
        message: '登录信息过期，请重新登录',
        data: null,
      };
    }

    // 删除token
    await tokenRepository.remove(tokenEntity);
    return {
      code: CODE_STATUS.SUCCESS,
      message: '退出登录成功',
      data: null,
    };
  } catch (error) {
    return {
      code: CODE_STATUS.SYSTEM_ERROR,
      message: `退出登录失败: ${errorHandler(error)}`,
      data: null,
    };
  }
}
