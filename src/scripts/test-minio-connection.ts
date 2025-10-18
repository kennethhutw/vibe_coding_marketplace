#!/usr/bin/env tsx

/**
 * MinIO 連接測試腳本
 * 
 * 使用方法：
 * npx tsx src/scripts/test-minio-connection.ts
 */

import { minioClient, ensureBucketExists, uploadToMinio, deleteFromMinio, BUCKET_NAME } from '../lib/minio';

async function testMinIOConnection() {
  console.log('🔍 測試 MinIO 連接...\n');

  try {
    // 1. 測試基本連接
    console.log('1. 測試基本連接...');
    const buckets = await minioClient.listBuckets();
    console.log('✅ MinIO 連接成功');
    console.log(`📦 現有 buckets: ${buckets.map(b => b.name).join(', ')}\n`);

    // 2. 測試 bucket 創建
    console.log('2. 測試 bucket 創建...');
    await ensureBucketExists();
    console.log(`✅ Bucket "${BUCKET_NAME}" 已準備就緒\n`);

    // 3. 測試文件上傳
    console.log('3. 測試文件上傳...');
    const testContent = Buffer.from('Hello MinIO! This is a test file.', 'utf-8');
    const testFileName = `test-${Date.now()}.txt`;
    
    const fileUrl = await uploadToMinio(testFileName, testContent, 'text/plain', 'test');
    console.log('✅ 文件上傳成功');
    console.log(`📄 文件 URL: ${fileUrl}\n`);

    // 4. 測試文件列表
    console.log('4. 測試文件列表...');
    const files = await listFiles('test/');
    console.log('✅ 文件列表獲取成功');
    console.log(`📋 測試文件夾中的文件: ${files.length} 個\n`);

    // 5. 測試刪除功能
    console.log('5. 測試刪除功能...');
    await deleteFromMinio(`test/${testFileName}`);
    console.log('✅ 刪除功能測試成功\n');

    console.log('🎉 所有測試通過！MinIO 配置正確。');

  } catch (error) {
    console.error('❌ MinIO 測試失敗:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        console.log('\n💡 建議：');
        console.log('1. 確保 MinIO 服務器正在運行');
        console.log('2. 檢查 MINIO_ENDPOINT 和 MINIO_PORT 配置');
        console.log('3. 使用以下命令啟動 MinIO:');
        console.log('   docker run -p 9000:9000 -p 9001:9001 minio/minio server /data --console-address ":9001"');
      } else if (error.message.includes('Access Denied')) {
        console.log('\n💡 建議：');
        console.log('1. 檢查 MINIO_ACCESS_KEY 和 MINIO_SECRET_KEY 配置');
        console.log('2. 確保 MinIO 服務器的認證信息正確');
      }
    }
    
    process.exit(1);
  }
}

async function listFiles(prefix: string = ''): Promise<string[]> {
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
}

// 執行測試
if (require.main === module) {
  testMinIOConnection();
}