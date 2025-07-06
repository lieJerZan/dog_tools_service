import crypto from 'crypto';

/**
 * 混合加密：使用 AES 对数据加密，再用 RSA 公钥加密 AES 密钥
 */
export function hybridEncrypt({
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
        oaepHash: 'sha1', // 必须明确，匹配 .NET Framework 的默认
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
export function hybridDecrypt({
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
      oaepHash: 'sha1', // 必须明确，匹配 .NET Framework 的默认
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
