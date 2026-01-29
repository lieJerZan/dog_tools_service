// 接口状态码
export const CODE_STATUS = {
  SUCCESS: 0, // 成功
  PARAM_ERROR: 1001, // 参数校验失败
  PARAM_ERROR_USER: 10011, // 用户参数校验失败
  PARAM_ERROR_USER_EXIST: 10012, // 用户已存在
  PARAM_ERROR_USER_NOT_EXIST: 10013, // 用户不存在
  PARAM_ERROR_USER_PASSWORD: 10014, // 密码错误
  PARAM_ERROR_DEVICE: 10021, // 设备参数校验失败
  PARAM_ERROR_DEVICE_NOT_EXIST: 10022, // 设备不存在
  PARAM_ERROR_DEVICE_LIMIT: 10023, // 设备数量上限
  PARAM_ERROR_TOOLS_ERR: 10031, // 工具版本信息错误
  PARAM_ERROR_TOOLS_REPEAT: 10032, // 工具版本信息重复
  USER_NOT_LOGIN: 1004, // 用户未登录
  ADMIN_USER_NOT_LOGIN: 10041, // 管理员用户未登录
  NO_PERMISSION: 1005, // 无操作权限
  SYSTEM_ERROR: 3001, // 系统内部错误
  DB_CONNECT_ERROR: 3002, // 数据库连接失败
  PARAM_ERROR_TOKEN: 3003, // token参数错误
  PARAM_ERROR_TOKEN_NOT_EXIST: 3004, // token不存在
  PARAM_ERROR_TOKEN_EXPIRE: 3005, // token过期
  PARAM_ERROR_TOKEN_INVALID: 3006, // token无效
  PARAM_ERROR_TRIAL_EXPIRE: 3007, // 试用期已过
  UNKNOWN_ERROR: 5000, // 未知错误
};

export const DEVICE_LIMIT = 1; // 设备数量限制

export const USER_LOGIN_EXPIRE_TIME = 60 * 60 * 24 * 15; // 用户登录过期时间，单位：秒(暂时设定为15天)

export const TRIAL_TIME = 60 * 60 * 24 * 5; // 用户试用时间，单位：秒(暂时设定为5天)

export const AES_MODE = 'aes-256-cbc'; // aes加密方式
