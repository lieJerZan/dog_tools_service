import { AppDataSource } from '../entities';
import { AdminToken } from '../entities/AdminToken';
import { CODE_STATUS } from '../constants/codeConst';

// 校验管理员登录token是否有效
export const checkAdminToken = async (token: string | undefined) => {
  if (!token) {
    return {
      code: CODE_STATUS.ADMIN_USER_NOT_LOGIN,
      message: '管理员未登录，请登录',
      data: null,
    };
  }
  // 获取管理员token
  const adminToken = await AppDataSource.getRepository(AdminToken).findOne({
    where: { token },
    relations: ['adminUser'],
  });
  // 判断管理员token是否存在
  if (!adminToken) {
    return {
      code: CODE_STATUS.ADMIN_USER_NOT_LOGIN,
      message: '无操作权限，请登录',
      data: null,
    };
  }
  // 判断管理员token是否过期
  if (adminToken.expire_time < new Date()) {
    // 管理员token过期，删除token
    await AppDataSource.getRepository(AdminToken).delete(adminToken.id);
    return {
      code: CODE_STATUS.ADMIN_USER_NOT_LOGIN,
      message: '无操作权限，请登录',
      data: null,
    };
  }
  return {
    code: CODE_STATUS.SUCCESS,
    message: '操作成功',
    data: adminToken,
  };
};
