// imageLoader.js (建議放在獨立檔案，或直接定義在元件中)

/**
 * Next.js Image Component 的自訂載入器
 * @param {object} param0 - Next.js 傳入的參數
 * @param {string} param0.src - 傳給 <Image> 的 src (在這裡是 MinIO 的 objectName)
 * @param {number} param0.width - Next.js 根據裝置大小計算出的寬度
 * @param {number} param0.quality - Next.js 建議的圖片品質 (0-100)
 * @returns {string} 完整的 API 圖片 URL
 */

interface ImageProps {
    src: string;
    width?: string | null;
    quality?: string | null;
}
const minioLoader: React.FC<ImageProps> = ({
    src,
    width,
    quality
}) => {
    // src 就是您在 <Image> 中傳入的 'path/to/my-image.jpg'

    // 1. 確保 src 存在
    if (!src) {
        return '';
    }

    // 2. 構建 API URL
    // 將 MinIO 的 objectName 和 Next.js 的優化參數作為 Query String 傳給您的 API Route
    const url = `/api/image?objectName=${encodeURIComponent(src)}&width=${width}&quality=${quality || 75}`;

    return url;
};

export default minioLoader;