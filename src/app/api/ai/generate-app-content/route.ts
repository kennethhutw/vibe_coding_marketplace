import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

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

    const { appName, category, contentType } = await request.json();

    if (!appName) {
      return NextResponse.json(
        { error: '應用程式名稱是必需的' },
        { status: 400 }
      );
    }

    // 根據不同的內容類型生成不同的內容
    let generatedContent:any = '';

    switch (contentType) {
      case 'description':
        generatedContent = generateDescription(appName, category);
        break;
      case 'longDescription':
        generatedContent = generateLongDescription(appName, category);
        break;
      case 'features':
        generatedContent = generateFeatures(appName, category);
        break;
      case 'tags':
        generatedContent = generateTags(appName, category);
        break;
      default:
        return NextResponse.json(
          { error: '不支援的內容類型' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      content: generatedContent,
      contentType
    });

  } catch (error) {
    console.error('AI content generation error:', error);
    return NextResponse.json(
      { error: '內容生成失敗' },
      { status: 500 }
    );
  }
}

function generateDescription(appName: string, category?: string): string {
  const templates = [
    `${appName} 是一個創新的${category || '應用程式'}，旨在為用戶提供優質的體驗和實用的功能。`,
    `探索 ${appName} 的強大功能，這是一個專為現代用戶設計的${category || '解決方案'}。`,
    `${appName} 結合了先進技術和用戶友好的設計，為您帶來全新的${category || '應用'}體驗。`,
    `使用 ${appName} 來提升您的工作效率和生活品質，這是一個功能豐富的${category || '工具'}。`
  ];
  
  return templates[Math.floor(Math.random() * templates.length)];
}

function generateLongDescription(appName: string, category?: string): string {
  const categoryDescriptions: Record<string, string> = {
    '生產力工具': `${appName} 是一個強大的生產力工具，專為提高工作效率而設計。它提供了直觀的用戶界面和豐富的功能，幫助用戶更好地管理任務、時間和資源。

主要特點包括：
• 智能任務管理和優先級排序
• 實時協作和團隊溝通功能
• 詳細的進度追蹤和報告
• 跨平台同步，隨時隨地訪問
• 可自定義的工作流程和模板

無論您是個人用戶還是團隊成員，${appName} 都能幫助您實現更高的工作效率和更好的成果。`,

    '開發工具': `${appName} 是一個專業的開發工具，為開發者提供了全面的解決方案。它集成了現代開發所需的各種功能，從代碼編寫到部署管理，一應俱全。

核心功能：
• 智能代碼編輯和語法高亮
• 內置調試和測試工具
• 版本控制和協作功能
• 自動化構建和部署
• 豐富的插件生態系統

${appName} 支持多種編程語言和框架，是開發者提高開發效率的理想選擇。`,

    '設計工具': `${appName} 是一個創新的設計工具，為設計師和創意工作者提供了強大的創作平台。它結合了專業級功能和易用性，讓設計工作變得更加高效和有趣。

設計特色：
• 直觀的拖拽式界面設計
• 豐富的設計模板和素材庫
• 實時協作和評論功能
• 多格式導出和分享選項
• AI 輔助設計建議

無論是平面設計、UI/UX 設計還是品牌設計，${appName} 都能滿足您的創作需求。`,

    default: `${appName} 是一個功能豐富的應用程式，專為滿足用戶的各種需求而設計。它採用了最新的技術和設計理念，為用戶提供了優質的使用體驗。

主要優勢：
• 用戶友好的界面設計
• 穩定可靠的性能表現
• 豐富的功能和選項
• 持續的更新和改進
• 專業的技術支持

${appName} 致力於為用戶創造價值，提供實用的解決方案。`
  };

  return categoryDescriptions[category || 'default'];
}

function generateFeatures(appName: string, category?: string): string[] {
  const categoryFeatures: Record<string, string[]> = {
    '生產力工具': [
      '任務管理和待辦清單',
      '時間追蹤和統計',
      '團隊協作功能',
      '文件共享和同步',
      '自動化工作流程',
      '報告和分析',
      '移動端支持',
      '第三方集成'
    ],
    '開發工具': [
      '代碼編輯和高亮',
      '智能代碼補全',
      '調試和測試工具',
      '版本控制集成',
      '項目管理功能',
      '插件擴展支持',
      '多語言支持',
      '雲端同步'
    ],
    '設計工具': [
      '拖拽式設計界面',
      '豐富的設計模板',
      '向量圖形編輯',
      '圖層管理',
      '顏色和字體管理',
      '實時預覽',
      '多格式導出',
      '協作和分享'
    ],
    default: [
      '直觀的用戶界面',
      '快速響應性能',
      '數據安全保護',
      '跨平台兼容',
      '離線功能支持',
      '自定義設置',
      '技術支持',
      '定期更新'
    ]
  };

  const features = categoryFeatures[category || 'default'];
  // 隨機選擇 4-6 個特性
  const selectedFeatures = features
    .sort(() => 0.5 - Math.random())
    .slice(0, Math.floor(Math.random() * 3) + 4);
  
  return selectedFeatures;
}

function generateTags(appName: string, category?: string): string[] {
  const categoryTags: Record<string, string[]> = {
    '生產力工具': ['productivity', 'task-management', 'collaboration', 'efficiency', 'workflow', 'organization'],
    '開發工具': ['development', 'coding', 'programming', 'debugging', 'version-control', 'IDE'],
    '設計工具': ['design', 'graphics', 'creative', 'UI', 'UX', 'visual'],
    '商業應用': ['business', 'enterprise', 'management', 'analytics', 'CRM', 'finance'],
    '教育學習': ['education', 'learning', 'training', 'knowledge', 'study', 'academic'],
    '娛樂遊戲': ['entertainment', 'gaming', 'fun', 'leisure', 'social', 'interactive'],
    default: ['app', 'software', 'tool', 'utility', 'platform', 'solution']
  };

  const tags = categoryTags[category || 'default'];
  // 隨機選擇 3-5 個標籤
  const selectedTags = tags
    .sort(() => 0.5 - Math.random())
    .slice(0, Math.floor(Math.random() * 3) + 3);
  
  return selectedTags;
}