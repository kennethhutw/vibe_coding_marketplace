import { useState, useCallback } from 'react';
import { useToastHelpers } from './useToastHelpers';

interface GenerateContentOptions {
  appName: string;
  category?: string;
  contentType: 'description' | 'longDescription' | 'features' | 'tags';
}

export const useAIContentGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const { showSuccess, showError } = useToastHelpers();

  const generateContent = useCallback(async (options: GenerateContentOptions) => {
    if (!options.appName.trim()) {
      showError('請先輸入應用程式名稱');
      return null;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/ai/generate-app-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '生成失敗');
      }

      const data = await response.json();
      showSuccess(`AI ${getContentTypeLabel(options.contentType)} 生成完成！`);
      
      return data.content;
    } catch (error) {
      console.error('AI generation error:', error);
      showError(error instanceof Error ? error.message : 'AI 內容生成失敗');
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, [showSuccess, showError]);

  const generateMultipleContent = useCallback(async (
    appName: string, 
    category?: string,
    contentTypes: Array<'description' | 'longDescription' | 'features' | 'tags'> = ['description', 'longDescription', 'features', 'tags']
  ) => {
    if (!appName.trim()) {
      showError('請先輸入應用程式名稱');
      return {};
    }

    setIsGenerating(true);
    
    try {
      // 並行生成所有內容
      const promises = contentTypes.map(contentType =>
        fetch('/api/ai/generate-app-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appName, category, contentType })
        })
      );

      const responses = await Promise.all(promises);
      const results = await Promise.all(responses.map(res => res.json()));

      const generatedContent: Record<string, any> = {};
      
      contentTypes.forEach((contentType, index) => {
        if (responses[index].ok) {
          generatedContent[contentType] = results[index].content;
        }
      });

      showSuccess('AI 內容生成完成！');
      return generatedContent;
    } catch (error) {
      console.error('AI generation error:', error);
      showError('AI 內容生成失敗');
      return {};
    } finally {
      setIsGenerating(false);
    }
  }, [showSuccess, showError]);

  return {
    isGenerating,
    generateContent,
    generateMultipleContent
  };
};

function getContentTypeLabel(contentType: string): string {
  const labels: Record<string, string> = {
    description: '簡短描述',
    longDescription: '詳細描述',
    features: '功能特色',
    tags: '標籤'
  };
  
  return labels[contentType] || contentType;
}