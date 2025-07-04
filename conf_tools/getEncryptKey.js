const crypto = require('crypto');

// 生成 RSA 密钥对
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
});

// 导出 PEM 格式的密钥
console.log(publicKey.export({ type: 'pkcs1', format: 'pem' }));
console.log(privateKey.export({ type: 'pkcs1', format: 'pem' }));
