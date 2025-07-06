import crypto from 'crypto';
import { publicKeyA } from '../src/constants/rsaKeyPairA';

/**
 * 混合加密：使用 AES 对数据加密，再用 RSA 公钥加密 AES 密钥
 */
function hybridEncrypt({
  payload,
  aesMode,
  publicKey,
}: {
  payload: object;
  aesMode: string;
  publicKey: string;
}) {
  const aesKey = crypto.randomBytes(32); // AES-256
  const iv = crypto.randomBytes(16); // IV 必须是 16 字节

  // AES 对称加密数据
  const cipher = crypto.createCipheriv(aesMode, aesKey, iv);
  let encrypted = cipher.update(JSON.stringify(payload), 'utf8', 'base64');
  encrypted += cipher.final('base64');

  // 使用 RSA 公钥加密 AES 密钥
  const encryptedKey = crypto
    .publicEncrypt(
      {
        key: publicKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      },
      aesKey
    )
    .toString('base64');

  return {
    encryptedKey,
    iv: iv.toString('base64'),
    cipherText: encrypted,
  };
}

// 混合解密：使用 RSA 私钥解密 AES 密钥，再用 AES 对称解密数据
function hybridDecrypt({
  encryptedKey,
  aesMode,
  iv,
  cipherText,
  privateKey,
}: {
  encryptedKey: string;
  aesMode: string;
  iv: string;
  cipherText: string;
  privateKey: string;
}) {
  // 使用 RSA 私钥解密 AES 密钥
  const aesKey = crypto.privateDecrypt(
    {
      key: privateKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
    },
    Buffer.from(encryptedKey, 'base64')
  );

  // AES 对称解密数据
  const decipher = crypto.createDecipheriv(
    aesMode,
    aesKey,
    Buffer.from(iv, 'base64')
  );
  let decrypted = decipher.update(cipherText, 'base64', 'utf8');
  decrypted += decipher.final('utf8');

  return JSON.parse(decrypted);
}

console.log(
  hybridEncrypt({
    payload: {
      token: '7eecba2c-15af-4c51-8c45-85349f4a0f5f',
      bios_sn: 'bios_sn11',
      system_sn: 'system_sn11',
      device_uuid: 'device_uuid11',
      version: '1.0.1',
      timestamp: 1725554545,
    },
    aesMode: 'aes-256-cbc',
    publicKey: publicKeyA,
  })
);
