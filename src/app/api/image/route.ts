
import { NextRequest, NextResponse } from 'next/server';
import { minioClient } from '@/lib/minio';

const BUCKET_NAME = process.env.MINIO_BUCKET || 'vibe-platform';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    // 假設圖片路徑是透過 query string 傳入，例如：/api/image?objectName=path/to/my-image.jpg
    const objectName = searchParams.get('objectName');
    console.log("objectName =============", objectName);

    if (!objectName) {
        return NextResponse.json({ error: 'Missing objectName parameter' }, { status: 400 });
    }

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
        // 4. 返回響應，設定正確的 Content-Type
        return new NextResponse(webStream, {
            headers: {
                // 必須設定 Content-Type 讓瀏覽器知道這是圖片
                'Content-Type': contentType,
                'Content-Length': stat.size.toString(),
            },
            status: 200
        });

    } catch (err: any) {
        console.error('Error fetching image from MinIO:', err);
        // 處理找不到檔案的錯誤
        if (err.code === 'NoSuchKey') {
            return new NextResponse('Image Not Found', { status: 404 });
        }
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}