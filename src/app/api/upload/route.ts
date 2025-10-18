import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { uploadToMinio } from '@/lib/minio';

export async function POST(request: NextRequest) {
  try {
    // 檢查用戶認證
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: '未授權訪問' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string;

    if (!file) {
      return NextResponse.json(
        { error: '未找到檔案' },
        { status: 400 }
      );
    }

    // 驗證檔案類型
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: '只支援圖片檔案' },
        { status: 400 }
      );
    }

    // 驗證檔案大小 (5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: '檔案大小不能超過 5MB' },
        { status: 400 }
      );
    }

    // 生成檔案名稱
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop();
    const fileName = `${type}-${session.user.id}-${timestamp}.${fileExtension}`;

    // 上傳到 MinIO
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // 根據類型決定存儲文件夾
    const folder = type === 'app-logo' ? 'app-logos' : 
                   type === 'app-screenshot' ? 'app-screenshots' :
                   type === 'profile-avatar' ? 'avatars' : 'uploads';
    
    const fileUrl = await uploadToMinio(fileName, buffer, file.type, folder);

    return NextResponse.json({
      success: true,
      url: fileUrl,
      fileName: fileName
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: '檔案上傳失敗' },
      { status: 500 }
    );
  }
}