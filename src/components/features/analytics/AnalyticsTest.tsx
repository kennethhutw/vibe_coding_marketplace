'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAnalytics } from '@/hooks/useAnalytics';
import { 
  Play, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  BarChart3,
  Users,
  Eye,
  Download
} from 'lucide-react';

export function AnalyticsTest() {
  const [testResults, setTestResults] = useState<Record<string, 'pending' | 'success' | 'error'>>({});
  const [isRunning, setIsRunning] = useState(false);
  const analytics = useAnalytics();

  const tests = [
    {
      id: 'pageView',
      name: '頁面瀏覽追蹤',
      description: '測試頁面瀏覽事件追蹤',
      icon: <Eye className="w-4 h-4" />,
      action: () => analytics.trackPageView('/test-page', { testMode: true })
    },
    {
      id: 'appView',
      name: '應用程式瀏覽追蹤',
      description: '測試應用程式瀏覽事件追蹤',
      icon: <BarChart3 className="w-4 h-4" />,
      action: () => analytics.trackAppView('test-app-id', 'Test App')
    },
    {
      id: 'appDownload',
      name: '應用程式下載追蹤',
      description: '測試應用程式下載事件追蹤',
      icon: <Download className="w-4 h-4" />,
      action: () => analytics.trackAppDownload('test-app-id', 'Test App')
    },
    {
      id: 'search',
      name: '搜尋追蹤',
      description: '測試搜尋事件追蹤',
      icon: <Users className="w-4 h-4" />,
      action: () => analytics.trackSearch('test query', 5)
    }
  ];

  const runTest = async (test: typeof tests[0]) => {
    setTestResults(prev => ({ ...prev, [test.id]: 'pending' }));
    
    try {
      await test.action();
      setTestResults(prev => ({ ...prev, [test.id]: 'success' }));
    } catch (error) {
      console.error(`Test ${test.id} failed:`, error);
      setTestResults(prev => ({ ...prev, [test.id]: 'error' }));
    }
  };

  const runAllTests = async () => {
    setIsRunning(true);
    setTestResults({});

    for (const test of tests) {
      await runTest(test);
      // 添加小延遲避免請求過於頻繁
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setIsRunning(false);
  };

  const getStatusIcon = (status: 'pending' | 'success' | 'error' | undefined) => {
    switch (status) {
      case 'pending':
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: 'pending' | 'success' | 'error' | undefined) => {
    switch (status) {
      case 'pending':
        return 'border-blue-200 bg-blue-50';
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-gray-200 bg-white';
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            分析系統測試
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            測試各種分析事件追蹤功能
          </p>
        </div>
        
        <Button
          onClick={runAllTests}
          disabled={isRunning}
          className="flex items-center gap-2"
        >
          <Play className="w-4 h-4" />
          {isRunning ? '測試中...' : '運行所有測試'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tests.map((test) => (
          <div
            key={test.id}
            className={`p-4 border rounded-lg transition-colors ${getStatusColor(testResults[test.id])}`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {test.icon}
                <h4 className="font-medium text-gray-900">
                  {test.name}
                </h4>
              </div>
              {getStatusIcon(testResults[test.id])}
            </div>
            
            <p className="text-sm text-gray-600 mb-3">
              {test.description}
            </p>
            
            <Button
              onClick={() => runTest(test)}
              disabled={isRunning || testResults[test.id] === 'pending'}
              variant="outline"
              size="sm"
              className="w-full"
            >
              {testResults[test.id] === 'pending' ? '測試中...' : '單獨測試'}
            </Button>
          </div>
        ))}
      </div>

      {Object.keys(testResults).length > 0 && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">測試結果</h4>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {Object.values(testResults).filter(r => r === 'success').length}
              </div>
              <div className="text-gray-600">成功</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {Object.values(testResults).filter(r => r === 'error').length}
              </div>
              <div className="text-gray-600">失敗</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {Object.values(testResults).filter(r => r === 'pending').length}
              </div>
              <div className="text-gray-600">進行中</div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}