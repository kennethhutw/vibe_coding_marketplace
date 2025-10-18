import { useState, useCallback } from 'react';
import { useToastHelpers } from './useToastHelpers';

interface FileInfo {
  fileName: string;
  fullPath: string;
  url: string;
  type: string;
  uploadedAt: number;
}

interface UploadResult {
  success: boolean;
  url: string;
  fileName: string;
}

export const useFileManager = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [files, setFiles] = useState<FileInfo[]>([]);
  const { showSuccess, showError } = useToastHelpers();

  // 上傳文件
  const uploadFile = useCallback(async (
    file: File, 
    type: string = 'upload'
  ): Promise<UploadResult | null> => {
    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '上傳失敗');
      }

      const result = await response.json();
      showSuccess('文件上傳成功');
      
      return result;
    } catch (error) {
      console.error('Upload error:', error);
      showError(error instanceof Error ? error.message : '上傳失敗');
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [showSuccess, showError]);

  // 刪除文件
  const deleteFile = useCallback(async (fileUrl: string): Promise<boolean> => {
    setIsDeleting(true);
    
    try {
      const response = await fetch(`/api/upload/delete?url=${encodeURIComponent(fileUrl)}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '刪除失敗');
      }

      showSuccess('文件刪除成功');
      return true;
    } catch (error) {
      console.error('Delete error:', error);
      showError(error instanceof Error ? error.message : '刪除失敗');
      return false;
    } finally {
      setIsDeleting(false);
    }
  }, [showSuccess, showError]);

  // 獲取文件列表
  const fetchFiles = useCallback(async (type?: string): Promise<FileInfo[]> => {
    try {
      const url = type ? `/api/upload/files?type=${type}` : '/api/upload/files';
      const response = await fetch(url);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '獲取文件列表失敗');
      }

      const result = await response.json();
      setFiles(result.files || []);
      return result.files || [];
    } catch (error) {
      console.error('Fetch files error:', error);
      showError(error instanceof Error ? error.message : '獲取文件列表失敗');
      return [];
    }
  }, [showError]);

  // 驗證文件
  const validateFile = useCallback((
    file: File,
    options: {
      maxSize?: number; // bytes
      allowedTypes?: string[];
      maxWidth?: number;
      maxHeight?: number;
    } = {}
  ): Promise<boolean> => {
    return new Promise((resolve) => {
      const {
        maxSize = 5 * 1024 * 1024, // 5MB
        allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        maxWidth,
        maxHeight
      } = options;

      // 檢查文件大小
      if (file.size > maxSize) {
        showError(`文件大小不能超過 ${Math.round(maxSize / 1024 / 1024)}MB`);
        resolve(false);
        return;
      }

      // 檢查文件類型
      if (!allowedTypes.includes(file.type)) {
        showError(`不支援的文件類型。支援的類型：${allowedTypes.join(', ')}`);
        resolve(false);
        return;
      }

      // 如果是圖片且需要檢查尺寸
      if (file.type.startsWith('image/') && (maxWidth || maxHeight)) {
        const img = new Image();
        const url = URL.createObjectURL(file);
        
        img.onload = () => {
          URL.revokeObjectURL(url);
          
          if (maxWidth && img.width > maxWidth) {
            showError(`圖片寬度不能超過 ${maxWidth}px`);
            resolve(false);
            return;
          }
          
          if (maxHeight && img.height > maxHeight) {
            showError(`圖片高度不能超過 ${maxHeight}px`);
            resolve(false);
            return;
          }
          
          resolve(true);
        };
        
        img.onerror = () => {
          URL.revokeObjectURL(url);
          showError('無法讀取圖片文件');
          resolve(false);
        };
        
        img.src = url;
      } else {
        resolve(true);
      }
    });
  }, [showError]);

  return {
    // 狀態
    isUploading,
    isDeleting,
    files,
    
    // 方法
    uploadFile,
    deleteFile,
    fetchFiles,
    validateFile,
  };
};