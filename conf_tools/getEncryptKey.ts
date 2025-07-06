const crypto = require('crypto');

// 生成 RSA 密钥对
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
});

// 导出 PEM 格式的密钥
const publicKeyPem = publicKey.export({ type: 'pkcs1', format: 'pem' });
const privateKeyPem = privateKey.export({ type: 'pkcs1', format: 'pem' });
console.log("公钥：", publicKeyPem);
console.log("私钥：",privateKeyPem);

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
    { key: publicKeyPem, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING },
    Buffer.from(JSON.stringify(data))
  )
  .toString('base64');
console.log('加密后的数据：', encryptedData);
// 解密数据
const decryptedData = JSON.parse(
  crypto
    .privateDecrypt(
      { key: privateKeyPem, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING },
      Buffer.from(encryptedData, 'base64')
    )
    .toString()
);

console.log('解密后的数据：', decryptedData);
