import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { listFiles, getFileUrl } from '@/lib/minio';

export async function GET(request: NextRequest) {
  try {
    // 檢查用戶認證
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: '未授權訪問' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // app-logo, app-screenshot, avatar, etc.
    const userId = session.user.id;

    // 構建搜索前綴
    let prefix = '';
    if (type) {
      const folderMap: Record<string, string> = {
        'app-logo': 'app-logos',
        'app-screenshot': 'app-screenshots',
        'avatar': 'avatars',
        'profile-avatar': 'avatars'
      };
      
      const folder = folderMap[type] || 'uploads';
      prefix = `${folder}/${type}-${userId}`;
    } else {
      // 列出用戶的所有文件
      prefix = '';
    }

    // 獲取文件列表
    const files = await listFiles(prefix);
    
    // 過濾用戶的文件（如果沒有指定類型）
    const userFiles = files.filter(fileName => fileName.includes(userId));

    // 為每個文件生成 URL
    const filesWithUrls = await Promise.all(
      userFiles.map(async (fileName) => {
        try {
          const url = await getFileUrl(fileName);
          const fileParts = fileName.split('/');
          const actualFileName = fileParts[fileParts.length - 1];
          
          return {
            fileName: actualFileName,
            fullPath: fileName,
            url,
            type: fileParts[0], // folder name as type
            uploadedAt: extractTimestampFromFileName(actualFileName)
          };
        } catch (error) {
          console.error(`Error getting URL for ${fileName}:`, error);
          return null;
        }
      })
    );

    // 過濾掉失敗的文件
    const validFiles = filesWithUrls.filter(file => file !== null);

    // 按上傳時間排序（最新的在前）
    validFiles.sort((a, b) => (b?.uploadedAt || 0) - (a?.uploadedAt || 0));

    return NextResponse.json({
      success: true,
      files: validFiles,
      total: validFiles.length
    });

  } catch (error) {
    console.error('List files error:', error);
    return NextResponse.json(
      { error: '獲取文件列表失敗' },
      { status: 500 }
    );
  }
}

// 從文件名中提取時間戳
function extractTimestampFromFileName(fileName: string): number {
  const match = fileName.match(/-(\d+)\./);
  return match ? parseInt(match[1]) : 0;
}