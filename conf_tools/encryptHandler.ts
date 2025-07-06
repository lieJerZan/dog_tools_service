const crypto = require('crypto');
import { privateKeyA, publicKeyA } from '../src/constants/rsaKeyPairA';
import { privateKeyB, publicKeyB } from '../src/constants/rsaKeyPairB';

// 加密数据
const data = {
  userAccount: 'testjer1',
  password: '123456',
  bios_sn: 'bios_sn11',
  system_sn: 'system_sn11',
  device_uuid: 'device_uuid11',
};
const encryptedData = crypto
  .publicEncrypt(
    { key: publicKeyA, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING },
    Buffer.from(JSON.stringify(data))
  )
  .toString('base64');
console.log('加密后的数据：', encryptedData);
// 解密数据
const decryptedData = JSON.parse(
  crypto
    .privateDecrypt(
      { key: privateKeyA, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING },
      Buffer.from(encryptedData, 'base64')
    )
    .toString()
);

console.log('解密后的数据：', decryptedData);
