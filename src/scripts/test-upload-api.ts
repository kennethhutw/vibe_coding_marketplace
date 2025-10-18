#!/usr/bin/env tsx

/**
 * 上傳 API 測試腳本
 * 
 * 使用方法：
 * npx tsx src/scripts/test-upload-api.ts
 */

import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

async function testUploadAPI() {
  console.log('🔍 測試上傳 API...\n');

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003';

  try {
    // 創建測試圖片文件
    console.log('1. 創建測試圖片...');
    const testImagePath = join(process.cwd(), 'test-image.png');
    
    // 創建一個簡單的 PNG 圖片 (1x1 像素)
    const pngData = Buffer.from([
      0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
      0x00, 0x00, 0x00, 0x0D, // IHDR chunk length
      0x49, 0x48, 0x44, 0x52, // IHDR
      0x00, 0x00, 0x00, 0x01, // width: 1
      0x00, 0x00, 0x00, 0x01, // height: 1
      0x08, 0x02, 0x00, 0x00, 0x00, // bit depth, color type, compression, filter, interlace
      0x90, 0x77, 0x53, 0xDE, // CRC
      0x00, 0x00, 0x00, 0x0C, // IDAT chunk length
      0x49, 0x44, 0x41, 0x54, // IDAT
      0x08, 0x99, 0x01, 0x01, 0x00, 0x00, 0x00, 0xFF, 0xFF, 0x00, 0x00, 0x00, 0x02, 0x00, 0x01, // image data
      0xE2, 0x21, 0xBC, 0x33, // CRC
      0x00, 0x00, 0x00, 0x00, // IEND chunk length
      0x49, 0x45, 0x4E, 0x44, // IEND
      0xAE, 0x42, 0x60, 0x82  // CRC
    ]);
    
    writeFileSync(testImagePath, pngData);
    console.log('✅ 測試圖片創建成功\n');

    // 2. 測試上傳
    console.log('2. 測試文件上傳...');
    
    const formData = new FormData();
    const file = new File([pngData], 'test-logo.png', { type: 'image/png' });
    formData.append('file', file);
    formData.append('type', 'app-logo');

    const uploadResponse = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      body: formData,
      headers: {
        // 注意：不要設置 Content-Type，讓瀏覽器自動設置 multipart/form-data
      }
    });

    if (!uploadResponse.ok) {
      const error = await uploadResponse.text();
      throw new Error(`Upload failed: ${uploadResponse.status} ${error}`);
    }

    const uploadResult = await uploadResponse.json();
    console.log('✅ 文件上傳成功');
    console.log(`📄 文件 URL: ${uploadResult.url}`);
    console.log(`📝 文件名: ${uploadResult.fileName}\n`);

    // 3. 測試文件列表
    console.log('3. 測試文件列表...');
    
    const listResponse = await fetch(`${baseUrl}/api/upload/files?type=app-logo`);
    
    if (!listResponse.ok) {
      const error = await listResponse.text();
      throw new Error(`List files failed: ${listResponse.status} ${error}`);
    }

    const listResult = await listResponse.json();
    console.log('✅ 文件列表獲取成功');
    console.log(`📋 找到 ${listResult.total} 個文件\n`);

    // 4. 測試文件刪除
    console.log('4. 測試文件刪除...');
    
    const deleteResponse = await fetch(
      `${baseUrl}/api/upload/delete?url=${encodeURIComponent(uploadResult.url)}`,
      { method: 'DELETE' }
    );

    if (!deleteResponse.ok) {
      const error = await deleteResponse.text();
      throw new Error(`Delete failed: ${deleteResponse.status} ${error}`);
    }

    const deleteResult = await deleteResponse.json();
    console.log('✅ 文件刪除成功');
    console.log(`🗑️ 已刪除: ${deleteResult.deletedFile}\n`);

    // 5. 清理測試文件
    console.log('5. 清理測試文件...');
    try {
      const fs = await import('fs');
      fs.unlinkSync(testImagePath);
      console.log('✅ 本地測試文件已清理\n');
    } catch (error) {
      console.log('⚠️ 清理本地測試文件失敗（可能已被刪除）\n');
    }

    console.log('🎉 所有 API 測試通過！');

  } catch (error) {
    console.error('❌ API 測試失敗:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        console.log('\n💡 建議：');
        console.log('1. 確保開發服務器正在運行 (npm run dev)');
        console.log('2. 檢查 NEXT_PUBLIC_API_URL 配置');
      } else if (error.message.includes('401')) {
        console.log('\n💡 建議：');
        console.log('1. 此測試需要用戶認證');
        console.log('2. 請先登入應用程式，然後手動測試上傳功能');
      }
    }
    
    process.exit(1);
  }
}

// 執行測試
if (require.main === module) {
  testUploadAPI();
}