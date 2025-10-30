import { Client } from 'minio';

// MinIO 客戶端配置
const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: parseInt(process.env.MINIO_PORT || '9000'),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
});

const BUCKET_NAME = process.env.MINIO_BUCKET || 'vibe-platform';

// 確保 bucket 存在
export const ensureBucketExists = async () => {
  try {
    const exists = await minioClient.bucketExists(BUCKET_NAME);
    if (!exists) {
      await minioClient.makeBucket(BUCKET_NAME, 'us-east-1');
      console.log(`Created bucket: ${BUCKET_NAME}`);
    }
    // --- 步驟 2: 設定儲存桶政策為公開只讀 (Set Bucket Policy) ---
    // 這是 MinIO 內建的公開只讀政策名稱
    const policy = JSON.stringify({
      "Version": "2012-10-17",
      "Statement": [
        {
          "Effect": "Allow",
          "Principal": "*", // 匿名用戶
          "Action": ["s3:GetObject"], // 允許讀取物件
          "Resource": [`arn:aws:s3:::${BUCKET_NAME}/*`] // 作用於該儲存桶下所有物件
        }
      ]
    });

    console.log(`設定儲存桶 ${BUCKET_NAME} 政策為公開只讀...`);

    // 使用 setBucketPolicy 設定自訂 JSON 政策
    await minioClient.setBucketPolicy(BUCKET_NAME, policy);

    console.log(`儲存桶 ${BUCKET_NAME} 已成功設定為公開只讀.`);

  } catch (error) {
    console.error('Error ensuring bucket exists:', error);
    throw error;
  }
};

// 上傳檔案到 MinIO
export const uploadToMinio = async (
  fileName: string,
  buffer: Buffer,
  contentType: string,
  folder: string = 'uploads'
): Promise<string> => {
  try {
    await ensureBucketExists();

    const objectName = `${folder}/${fileName}`;

    // 設置檔案元數據
    const metaData = {
      'Content-Type': contentType,
      'Cache-Control': 'max-age=31536000', // 1 year
    };

    await minioClient.putObject(BUCKET_NAME, objectName, buffer, buffer.length, metaData);

    // 返回檔案的公開 URL
    const url = await getFileUrl(objectName);
    return url;
  } catch (error) {
    console.error('Error uploading to MinIO:', error);
    throw error;
  }
};

// 獲取檔案的公開 URL
export const getFileUrl = async (objectName: string): Promise<string> => {
  try {
    // 生成預簽名 URL (7 天有效期)
    const url = await minioClient.presignedGetObject(BUCKET_NAME, objectName, 7 * 24 * 60 * 60);
    return url;
  } catch (error) {
    console.error('Error getting file URL:', error);
    throw error;
  }
};

export const getFile = async (objectName: string): Promise<any> => {
  try {
    // 1. 獲取 MinIO 物件串流
    const dataStream = await minioClient.getObject(BUCKET_NAME, objectName);

    // 2. 獲取物件資訊以取得 Content-Type (可選，但建議)
    const stat = await minioClient.statObject(BUCKET_NAME, objectName);
    const contentType = stat.metaData['content-type'] || 'application/octet-stream';

    // 3. 將 MinIO 串流轉換為 Web Stream
    // MinIO getObject 返回 Node.js Stream，需轉為 Web Stream 以配合 NextResponse
    const webStream = new ReadableStream({
      async start(controller) {
        dataStream.on('data', (chunk) => {
          controller.enqueue(chunk);
        });
        dataStream.on('end', () => {
          controller.close();
        });
        dataStream.on('error', (err) => {
          controller.error(err);
        });
      }
    });

    return webStream;
  } catch (error) {
    console.error('Error getting file URL:', error);
    throw error;
  }
};

// 刪除檔案
export const deleteFromMinio = async (objectName: string): Promise<void> => {
  try {
    await minioClient.removeObject(BUCKET_NAME, objectName);
  } catch (error) {
    console.error('Error deleting from MinIO:', error);
    throw error;
  }
};

// 列出檔案
export const listFiles = async (prefix: string = ''): Promise<string[]> => {
  try {
    const objects: string[] = [];
    const stream = minioClient.listObjects(BUCKET_NAME, prefix, true);

    return new Promise((resolve, reject) => {
      stream.on('data', (obj) => {
        if (obj.name) {
          objects.push(obj.name);
        }
      });

      stream.on('end', () => {
        resolve(objects);
      });

      stream.on('error', (err) => {
        reject(err);
      });
    });
  } catch (error) {
    console.error('Error listing files:', error);
    throw error;
  }
};

export { minioClient, BUCKET_NAME };