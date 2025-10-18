'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  Clock,
  Activity,
  Server,
  Database,
  Globe,
  Zap
} from 'lucide-react';

interface ServiceStatus {
  name: string;
  status: 'operational' | 'degraded' | 'outage';
  uptime: string;
  responseTime: string;
  description: string;
}

interface Incident {
  id: string;
  title: string;
  status: 'investigating' | 'identified' | 'monitoring' | 'resolved';
  severity: 'minor' | 'major' | 'critical';
  startTime: string;
  updates: Array<{
    time: string;
    message: string;
    status: string;
  }>;
}

export default function StatusPage() {
  const [services, setServices] = useState<ServiceStatus[]>([
    {
      name: 'API 服務',
      status: 'operational',
      uptime: '99.98%',
      responseTime: '145ms',
      description: '核心 API 和後端服務'
    },
    {
      name: '網站前端',
      status: 'operational',
      uptime: '99.99%',
      responseTime: '89ms',
      description: '主要網站和用戶界面'
    },
    {
      name: '數據庫',
      status: 'operational',
      uptime: '99.95%',
      responseTime: '12ms',
      description: '主要數據庫和存儲服務'
    },
    {
      name: '支付系統',
      status: 'operational',
      uptime: '99.97%',
      responseTime: '234ms',
      description: '支付處理和交易服務'
    },
    {
      name: '文件存儲',
      status: 'degraded',
      uptime: '99.89%',
      responseTime: '456ms',
      description: '文件上傳和 CDN 服務'
    },
    {
      name: '通知服務',
      status: 'operational',
      uptime: '99.94%',
      responseTime: '67ms',
      description: '電子郵件和推送通知'
    }
  ]);

  const [incidents, setIncidents] = useState<Incident[]>([
    {
      id: '1',
      title: '文件上傳速度緩慢',
      status: 'monitoring',
      severity: 'minor',
      startTime: '2024-03-15 14:30',
      updates: [
        {
          time: '2024-03-15 15:45',
          message: '我們已經實施了修復措施，正在監控系統性能。',
          status: 'monitoring'
        },
        {
          time: '2024-03-15 15:15',
          message: '我們已經識別出問題原因，正在部署修復程序。',
          status: 'identified'
        },
        {
          time: '2024-03-15 14:30',
          message: '我們收到了關於文件上傳速度緩慢的報告，正在調查中。',
          status: 'investigating'
        }
      ]
    }
  ]);

  const [overallStatus, setOverallStatus] = useState<'operational' | 'degraded' | 'outage'>('degraded');

  useEffect(() => {
    // 模擬實時數據更新
    const interval = setInterval(() => {
      // 這裡可以添加實際的 API 調用來獲取最新狀態
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'degraded':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'outage':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'operational':
        return '正常運行';
      case 'degraded':
        return '性能下降';
      case 'outage':
        return '服務中斷';
      default:
        return '未知狀態';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'degraded':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'outage':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'minor':
        return 'bg-yellow-100 text-yellow-800';
      case 'major':
        return 'bg-orange-100 text-orange-800';
      case 'critical':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityText = (severity: string) => {
    switch (severity) {
      case 'minor':
        return '輕微';
      case 'major':
        return '重要';
      case 'critical':
        return '嚴重';
      default:
        return '未知';
    }
  };

  const getIncidentStatusText = (status: string) => {
    switch (status) {
      case 'investigating':
        return '調查中';
      case 'identified':
        return '已識別';
      case 'monitoring':
        return '監控中';
      case 'resolved':
        return '已解決';
      default:
        return '未知';
    }
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">系統狀態</h1>
          <p className="text-gray-600 mb-6">
            實時監控 Vibe Coding Platform 的服務狀態和性能指標
          </p>
          
          {/* Overall Status */}
          <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg border ${getStatusColor(overallStatus)}`}>
            {getStatusIcon(overallStatus)}
            <span className="font-medium">
              整體狀態：{getStatusText(overallStatus)}
            </span>
          </div>
        </div>

        {/* Last Updated */}
        <div className="text-center mb-8">
          <p className="text-sm text-gray-500">
            最後更新：{new Date().toLocaleString('zh-TW')}
          </p>
        </div>

        {/* Current Incidents */}
        {incidents.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">當前事件</h2>
            <div className="space-y-4">
              {incidents.map((incident) => (
                <div key={incident.id} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {incident.title}
                      </h3>
                      <div className="flex items-center space-x-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(incident.severity)}`}>
                          {getSeverityText(incident.severity)}
                        </span>
                        <span className="text-sm text-gray-500">
                          狀態：{getIncidentStatusText(incident.status)}
                        </span>
                        <span className="text-sm text-gray-500">
                          開始時間：{incident.startTime}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900">更新記錄</h4>
                    {incident.updates.map((update, index) => (
                      <div key={index} className="flex space-x-3">
                        <div className="flex-shrink-0">
                          <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-sm font-medium text-gray-900">
                              {getIncidentStatusText(update.status)}
                            </span>
                            <span className="text-sm text-gray-500">{update.time}</span>
                          </div>
                          <p className="text-sm text-gray-700">{update.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Services Status */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">服務狀態</h2>
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            {services.map((service, index) => (
              <div key={index} className={`p-6 ${index !== services.length - 1 ? 'border-b border-gray-100' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      {service.name === 'API 服務' && <Server className="w-6 h-6 text-gray-600" />}
                      {service.name === '網站前端' && <Globe className="w-6 h-6 text-gray-600" />}
                      {service.name === '數據庫' && <Database className="w-6 h-6 text-gray-600" />}
                      {service.name === '支付系統' && <Zap className="w-6 h-6 text-gray-600" />}
                      {(service.name === '文件存儲' || service.name === '通知服務') && <Activity className="w-6 h-6 text-gray-600" />}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{service.name}</h3>
                      <p className="text-sm text-gray-600">{service.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-6">
                    <div className="text-right">
                      <div className="text-sm text-gray-500">正常運行時間</div>
                      <div className="font-medium text-gray-900">{service.uptime}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">響應時間</div>
                      <div className="font-medium text-gray-900">{service.responseTime}</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(service.status)}
                      <span className="font-medium text-gray-900">
                        {getStatusText(service.status)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">性能指標</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">平均響應時間</h3>
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">156ms</div>
              <div className="text-sm text-green-600">↓ 12% 比上週</div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">系統正常運行時間</h3>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">99.96%</div>
              <div className="text-sm text-green-600">過去 30 天</div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">活躍用戶</h3>
                <Globe className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">2,847</div>
              <div className="text-sm text-blue-600">當前在線</div>
            </div>
          </div>
        </div>

        {/* Subscribe to Updates */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">訂閱狀態更新</h3>
          <p className="text-gray-600 mb-4">
            獲得系統狀態變更和維護通知的即時更新
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="輸入您的電子郵件"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              訂閱
            </button>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            如果您遇到任何問題，請 <a href="/contact" className="text-blue-600 hover:text-blue-800">聯繫我們的支援團隊</a>
          </p>
        </div>
      </div>
    </MainLayout>
  );
}