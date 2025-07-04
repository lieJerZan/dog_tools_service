import * as bcrypt from 'bcryptjs';
import { AppDataSource } from '../entities'
import { privateKeyB, publicKeyB } from '../constants/rsaKeyPairB';
import { User } from '../entities/User';
import { v4 as uuidv4 } from 'uuid';
const crypto = require('crypto');

const saltRounds = 10;

// 注册函数
export const register = async (username: string, password: string) => {
  const userRepository = AppDataSource.getRepository(User);
  const existingUser = await userRepository.findOne({ where: { username } });

  if (existingUser) {
    // return { success: false, message: '用户名已存在' };
    throw new Error('用户名已存在');
  }

  const hashedPassword = await bcrypt.hash(password, saltRounds);
  const newUser = userRepository.create({ username, password: hashedPassword, user_id: `u_${uuidv4()}` });
  await userRepository.save(newUser);

  return {
    ...newUser,
    password, // 不返回密码
  };
};

// 登录函数
export const login = async (
  username: string,
  password: string,
  bios_sn: string,
  system_sn: string,
  device_uuid: string
) => {
  const userRepository = AppDataSource.getRepository(User);
  const user = await userRepository.findOne({
    where: {
      username,
    },
    relations: ['devices'],
  });

  if (!user) {
    throw new Error('用户不存在');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error('用户名或密码错误');
  }

  // 检索到用户后，检查信息是否在列表里
  const existingDevice = user.devices.find(
    (device) =>
      device.bios_sn === bios_sn &&
      device.system_sn === system_sn &&
      device.device_uuid === device_uuid
  );

  if (!existingDevice) {
    // 设备不存在，注册设备
    // 先判断devices数量，如果超过1个，返回报错，不允许绑定
    if (user.devices.length >= 1) {
      throw new Error('设备数量超过限制，请联系管理员');
    }
    const deviceRepository = AppDataSource.getRepository('Device');
    const newDevice = deviceRepository.create({
      bios_sn,
      system_sn,
      device_uuid,
      last_login_time: new Date(), // 设置当前时间为最后登录时间
      user: user, // 关联用户
    });
    await deviceRepository.save(newDevice);
  } else {
    // 设备已存在，更新最后登录时间
    const deviceRepository = AppDataSource.getRepository('Device');
    // if (existingDevice) {
    //   existingDevice.last_login_time = new Date(); // 更新最后登录时间
    //   await deviceRepository.save(existingDevice);
    // }
  }

  const payload = {
    username: user.username,
    bios_sn,
    system_sn,
    device_uuid,
    version: '1.0.0',
    timestamp: new Date().getTime(),
  };

  // 使用公钥加密
  const encrypted = crypto.publicEncrypt(
    {
      key: publicKeyB,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
    },
    Buffer.from(JSON.stringify(payload))
  );

  return {
    payload: encrypted.toString('base64'),
  };
};

export async function checkStatus(payload: string) {
  const privateKeyB = `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDKCf/1TDCuj3IB
y9LT4K+zNLfbJ4bkpqKQtVi4HhpNocjgLK481RBSJMPJTLTEeSpMHIpAAs2Uwy5Z
P3WBxDcrXnJDXsxgBRLxMgGUmBRdE+nLUskIW6mClDh7SRFcpXHMwno2aqC23ydi
0AbTV7MBYMRdZSc5j+ouWRNnrILtkc+6s8sNGkxA33h8zhSujgFCTifXGy9QBl+d
+n6p8xpwG5DWIp5eDJdPP4xVERuEwtfdQowRor9YnLVdKvjRJKNkTm42R9wUfMYR
HaNUNDqMFUh/aBnRzp7A/lhxFH3jZPLYoQdELRy84c86q1p/MWTwpzZABRy+IYtV
BMwiygwbAgMBAAECggEAbDtXJu0d1yV5CYVK974R4YqIQ5q1JKAvzh2X3Woi5Rua
JJ1K6cOp7pdLWvcAj4/pHMTdOtVFlD/LAHyCUnXuqAj8ZSLPkVCmiRckyZl+ry4P
vKAomZWhBRap+0F1T5BBmlNEbQpJ9i0tSD3wqh79Aev4xZ9+l9OEvDdzscI0kVbp
+rUwzLpCB0ZZRvvZ4BOoMe8/eVMPVeDi6F5xtEnrYzW53KryGuKwyChOKKJL6gfp
ICgd7Us9jwaDfHM51ExSf6Gq7/Q20uTtNrtAV6hG8epjJTDLfcm6HmYyZouVP11E
OAEowxCZN+FfGTF8R8pMui+BaTz52fLgn7Mw1PrewQKBgQD/0U9Jl/Pp2V5pfVQh
zHwiQ/E0DLrnbzlDih6vpfe/6/14bJ2A+L/Gd4Yd630gNZfm8KNmlJXizjSh4LNN
CseCDDHs03YydRAZEw1oQ9ch8XaBHLr9yFMrPnY8xYcidv63DxSwy5QRqE/cqTGi
LI5KTRe7GM2vDwAKb2+ZA/LZkwKBgQDKLt/x0xqrE+ESolZjQ71IzOZRu9UXIgvm
muSDtxmaLgIO0/HqzniRpVhCN6P9jX/LYr1RuYjNEMdvMfvl8Acnf7CgaHRWLpua
2lwDgitY31QLfmojBLCfo4vsU5HSOpe7tII2EJPv3SmutPA+mVk/w+A/cVAU0dWe
+n87otL4WQKBgDcOvGrRamylHN3FXIsdsIXLa6lRKBTRaliv7GTPaqAC0X3OmqN8
ZgH4DYR4/2gkQLoyhmh4iD3VNZy1eMGXFVNW/pPC+0hmy30qDZOoLjAfAOtO3Kvs
JoJDIj14Idp4E+AgPcrDNe4K9I1AWO9XeZRiPT5GW1ZW+yJD05fyMp1DAoGBAK7/
dZylYT7UfQqY8ncGyc46c9wo3R8hu/VE+ie7kvBthCB7eLgJMDi4SbU+3bV4BTXw
Z/dVxL/iFwz60ZJLeJXKowGkh5WUz+BvwhbTU1ugKems6IcY5xu1/kV2bA/v4Sd5
7P6IyNNjtVFfkVZNev+DNhUTqgHrQaBSJ1Bh9YM5AoGACM2zVhoxJl1pX1dCBY3D
vfNcoXDlV6L5Warg1VtYSX4Y22frDj4sZw97r8RNsvHtOACma/yt8kz84n72jUFS
QaZQZI7fJtcINkKuTH5c5zCAX7Ocy5t8XGkvsvknjyK2wBRQyT1KvQiy8T/Ymvci
fgvwib0QwNj9fDik6dLr3UY=
-----END PRIVATE KEY-----`;
  // 使用私钥解密
  const decrypted = crypto.privateDecrypt(
    {
      key: privateKeyB,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
    },
    Buffer.from(payload, 'base64')
  );

  console.log('\nDecrypted:\n', decrypted.toString());

  // 解密后数据还原json
  const data = JSON.parse(decrypted.toString()) as {
    username: string;
    bios_sn: string;
    system_sn: string;
    device_uuid: string;
    version: '1.0.0';
    timestamp: number;
  };

  // 判断时间戳是否超过30天
  const currentTime = new Date().getTime();
  const timeDifference = currentTime - data.timestamp;
  const thirtyDaysInMilliseconds = 30 * 24 * 60 * 60 * 1000;
  if (timeDifference > thirtyDaysInMilliseconds) {
    throw new Error('Payload 已过期');
  }

  // 检查设备是否存在
  const userRepository = AppDataSource.getRepository(User);
  const user = await userRepository.findOne({
    where: {
      username: data.username,
      devices: {
        bios_sn: data.bios_sn,
        system_sn: data.system_sn,
        device_uuid: data.device_uuid,
      },
    },
    relations: ['devices'],
  });
  if (!user) {
    throw new Error('设备不存在或未注册');
  }

  const newPayload = {
    username: user.username,
    bios_sn: data.bios_sn,
    system_sn: data.system_sn,
    device_uuid: data.device_uuid,
    version: '1.0.0',
    timestamp: new Date().getTime(),
  };

  // 使用公钥加密
  const encrypted = crypto.publicEncrypt(
    {
      key: publicKeyB,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
    },
    Buffer.from(JSON.stringify(newPayload))
  );

  return {
    payload: encrypted.toString('base64'),
  };
}

export async function logout(payload: string) {
  // 使用私钥解密
  const decrypted = crypto.privateDecrypt(
    {
      key: privateKeyB,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
    },
    Buffer.from(payload, 'base64')
  );

  console.log('\nDecrypted:\n', decrypted.toString());

  // 解密后数据还原json
  const data = JSON.parse(decrypted.toString()) as {
    username: string;
    bios_sn: string;
    system_sn: string;
    device_uuid: string;
    version: '1.0.0';
    timestamp: number;
  };

  // 判断时间戳是否超过30天
  const currentTime = new Date().getTime();
  const timeDifference = currentTime - data.timestamp;
  const thirtyDaysInMilliseconds = 30 * 24 * 60 * 60 * 1000;
  if (timeDifference > thirtyDaysInMilliseconds) {
    throw new Error('Payload 已过期');
  }

  // 检查设备是否存在
  const userRepository = AppDataSource.getRepository(User);
  const user = await userRepository.findOne({
    where: {
      username: data.username,
      devices: {
        bios_sn: data.bios_sn,
        system_sn: data.system_sn,
        device_uuid: data.device_uuid,
      },
    },
    relations: ['devices'],
  });
  if (!user) {
    throw new Error('设备不存在或未注册');
  }

  // 删除设备
  const deviceRepository = AppDataSource.getRepository('Device');
  const device = user.devices.find(
    (device) =>
      device.bios_sn === data.bios_sn &&
      device.system_sn === data.system_sn &&
      device.device_uuid === data.device_uuid
  );
  if (!device) {
    throw new Error('设备不存在或未注册');
  }
  await deviceRepository.remove(device);
  return;
}
