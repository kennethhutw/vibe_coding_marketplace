'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, File } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useFileManager } from '@/hooks/useFileManager';

interface FileUploadProps {
  accept?: string;
  maxSize?: number; // bytes
  allowedTypes?: string[];
  type?: string; // upload type for API
  onUploadSuccess?: (url: string, fileName: string) => void;
  onUploadError?: (error: string) => void;
  onRemove?: () => void;
  preview?: string | null;
  className?: string;
  disabled?: boolean;
  multiple?: boolean;
  showPreview?: boolean;
  placeholder?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept = 'image/*',
  maxSize = 5 * 1024 * 1024, // 5MB
  allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  type = 'upload',
  onUploadSuccess,
  onUploadError,
  onRemove,
  preview,
  className = '',
  disabled = false,
  multiple = false,
  showPreview = true,
  placeholder = '點擊或拖拽文件到此處上傳'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const { uploadFile, deleteFile, isUploading, validateFile } = useFileManager();

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0]; // 目前只處理第一個文件

    // 驗證文件
    const isValid = await validateFile(file, {
      maxSize,
      allowedTypes
    });

    if (!isValid) return;

    // 上傳文件
    const result = await uploadFile(file, type);
    
    if (result) {
      onUploadSuccess?.(result.url, result.fileName);
    } else {
      onUploadError?.('上傳失敗');
    }
  };

  const handleClick = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (disabled) return;
    
    const files = e.dataTransfer.files;
    handleFileSelect(files);
  };

  const handleRemove = async () => {
    if (preview && onRemove) {
      // 如果有預覽圖片且是 URL，嘗試從服務器刪除
      if (preview.startsWith('http')) {
        await deleteFile(preview);
      }
      onRemove();
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`relative ${className}`}>
      {/* 文件輸入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
        disabled={disabled}
      />

      {/* 上傳區域 */}
      {!preview && (
        <div
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
            ${isDragOver 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${isUploading ? 'pointer-events-none' : ''}
          `}
        >
          {isUploading ? (
            <div className="flex flex-col items-center space-y-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="text-sm text-gray-600">上傳中...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-2">
              <Upload className="h-8 w-8 text-gray-400" />
              <p className="text-sm text-gray-600">{placeholder}</p>
              <p className="text-xs text-gray-500">
                支援格式：{allowedTypes.map(type => type.split('/')[1]).join(', ')}
              </p>
              <p className="text-xs text-gray-500">
                最大大小：{formatFileSize(maxSize)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 預覽區域 */}
      {preview && showPreview && (
        <div className="relative">
          {accept.includes('image') ? (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full h-48 object-cover rounded-lg border border-gray-200"
              />
              {!disabled && (
                <button
                  onClick={handleRemove}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  disabled={isUploading}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <File className="h-8 w-8 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">已上傳文件</p>
                  <p className="text-xs text-gray-500">{preview}</p>
                </div>
              </div>
              {!disabled && (
                <button
                  onClick={handleRemove}
                  className="p-1 text-red-500 hover:text-red-700 transition-colors"
                  disabled={isUploading}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 替換按鈕 */}
      {preview && (
        <div className="mt-2 flex space-x-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClick}
            disabled={disabled || isUploading}
          >
            {isUploading ? '上傳中...' : '替換文件'}
          </Button>
        </div>
      )}
    </div>
  );
};