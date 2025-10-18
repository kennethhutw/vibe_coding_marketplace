import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { deleteFromMinio } from '@/lib/minio';

export async function DELETE(request: NextRequest) {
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
    const fileUrl = searchParams.get('url');

    if (!fileUrl) {
      return NextResponse.json(
        { error: '缺少文件 URL 參數' },
        { status: 400 }
      );
    }

    // 從 URL 中提取 object name
    // 假設 URL 格式為: http://localhost:9000/vibe-platform/folder/filename
    // 或預簽名 URL 格式
    let objectName: string;
    
    try {
      const url = new URL(fileUrl);
      const pathParts = url.pathname.split('/');
      
      // 如果是預簽名 URL，路徑格式為 /bucket-name/folder/filename
      if (pathParts.length >= 3) {
        // 移除第一個空字符串和 bucket 名稱
        objectName = pathParts.slice(2).join('/');
      } else {
        throw new Error('Invalid URL format');
      }
    } catch (error) {
      // 如果 URL 解析失敗，嘗試從相對路徑提取
      const urlParts = fileUrl.split('/');
      const relevantParts = urlParts.filter(part => 
        part && !part.includes('localhost') && !part.includes('9000') && part !== 'vibe-platform'
      );
      objectName = relevantParts.join('/');
    }

    if (!objectName) {
      return NextResponse.json(
        { error: '無法解析文件路徑' },
        { status: 400 }
      );
    }

    // 安全檢查：確保用戶只能刪除自己的文件
    if (!objectName.includes(session.user.id)) {
      return NextResponse.json(
        { error: '無權限刪除此文件' },
        { status: 403 }
      );
    }

    // 從 MinIO 刪除文件
    await deleteFromMinio(objectName);

    return NextResponse.json({
      success: true,
      message: '文件刪除成功',
      deletedFile: objectName
    });

  } catch (error) {
    console.error('Delete error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('NoSuchKey')) {
        return NextResponse.json(
          { error: '文件不存在' },
          { status: 404 }
        );
      }
    }
    
    return NextResponse.json(
      { error: '文件刪除失敗' },
      { status: 500 }
    );
  }
}