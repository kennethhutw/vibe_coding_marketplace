#!/usr/bin/env tsx

/**
 * AI 內容生成測試腳本
 * 
 * 使用方法：
 * npx tsx src/scripts/test-ai-content.ts
 */

async function testAIContentGeneration() {
  console.log('🤖 測試 AI 內容生成...\n');

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003';
  const testApps = [
    { name: 'TaskMaster Pro', category: '生產力工具' },
    { name: 'CodeSnippet Manager', category: '開發工具' },
    { name: 'Design Studio', category: '設計工具' },
    { name: 'Learning Hub', category: '教育學習' }
  ];

  const contentTypes = ['description', 'longDescription', 'features', 'tags'];

  try {
    for (const app of testApps) {
      console.log(`\n📱 測試應用程式: ${app.name} (${app.category})`);
      console.log('=' .repeat(50));

      for (const contentType of contentTypes) {
        console.log(`\n🔄 生成 ${getContentTypeLabel(contentType)}...`);
        
        const response = await fetch(`${baseUrl}/api/ai/generate-app-content`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            appName: app.name,
            category: app.category,
            contentType
          })
        });

        if (response.ok) {
          const data = await response.json();
          console.log(`✅ ${getContentTypeLabel(contentType)} 生成成功:`);
          
          if (Array.isArray(data.content)) {
            console.log(`   ${data.content.join(', ')}`);
          } else {
            // 限制輸出長度
            const content = data.content.length > 100 
              ? data.content.substring(0, 100) + '...'
              : data.content;
            console.log(`   ${content}`);
          }
        } else {
          const error = await response.json();
          console.log(`❌ ${getContentTypeLabel(contentType)} 生成失敗: ${error.error}`);
        }

        // 添加小延遲避免請求過快
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    console.log('\n🎉 AI 內容生成測試完成！');

  } catch (error) {
    console.error('❌ 測試失敗:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        console.log('\n💡 建議：');
        console.log('1. 確保開發服務器正在運行 (npm run dev)');
        console.log('2. 檢查 NEXT_PUBLIC_API_URL 配置');
      }
    }
    
    process.exit(1);
  }
}

function getContentTypeLabel(contentType: string): string {
  const labels: Record<string, string> = {
    description: '簡短描述',
    longDescription: '詳細描述',
    features: '功能特色',
    tags: '標籤'
  };
  
  return labels[contentType] || contentType;
}

// 執行測試
if (require.main === module) {
  testAIContentGeneration();
}