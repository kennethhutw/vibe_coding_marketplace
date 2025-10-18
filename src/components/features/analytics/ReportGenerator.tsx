'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { 
  FileText, 
  Download, 
  Calendar, 
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Plus
} from 'lucide-react';

interface Report {
  _id: string;
  title: string;
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  dateRange: {
    start: string;
    end: string;
  };
  status: 'generating' | 'completed' | 'failed';
  generatedAt: string;
  generatedBy?: {
    username: string;
    displayName: string;
  };
  data?: {
    summary: Record<string, any>;
    charts: Array<{
      type: string;
      title: string;
      data: any[];
    }>;
    insights: string[];
  };
}

export function ReportGenerator() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customReport, setCustomReport] = useState({
    title: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/analytics/reports');
      const result = await response.json();

      if (result.success) {
        setReports(result.data.reports);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async (type: 'daily' | 'weekly' | 'monthly') => {
    try {
      setGenerating(true);
      const response = await fetch('/api/analytics/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type }),
      });

      const result = await response.json();

      if (result.success) {
        await fetchReports(); // 重新載入報告列表
      } else {
        console.error('Failed to generate report:', result.error);
      }
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setGenerating(false);
    }
  };

  const generateCustomReport = async () => {
    if (!customReport.title || !customReport.startDate || !customReport.endDate) {
      return;
    }

    try {
      setGenerating(true);
      const response = await fetch('/api/analytics/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'custom',
          customDateRange: {
            title: customReport.title,
            start: customReport.startDate,
            end: customReport.endDate
          }
        }),
      });

      const result = await response.json();

      if (result.success) {
        setShowCustomForm(false);
        setCustomReport({ title: '', startDate: '', endDate: '' });
        await fetchReports();
      } else {
        console.error('Failed to generate custom report:', result.error);
      }
    } catch (error) {
      console.error('Error generating custom report:', error);
    } finally {
      setGenerating(false);
    }
  };

  const downloadReport = (report: Report) => {
    if (!report.data) return;

    const reportData = {
      title: report.title,
      dateRange: report.dateRange,
      generatedAt: report.generatedAt,
      summary: report.data.summary,
      insights: report.data.insights,
      charts: report.data.charts.map(chart => ({
        title: chart.title,
        type: chart.type,
        dataPoints: chart.data.length
      }))
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getStatusIcon = (status: Report['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'generating':
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: Report['status']) => {
    const variants = {
      completed: 'default',
      failed: 'destructive',
      generating: 'secondary'
    } as const;

    const labels = {
      completed: '已完成',
      failed: '失敗',
      generating: '生成中'
    };

    return (
      <Badge variant={variants[status]}>
        {labels[status]}
      </Badge>
    );
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">載入報告中...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 生成新報告 */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">生成新報告</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <Button
            onClick={() => generateReport('daily')}
            disabled={generating}
            className="flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            每日報告
          </Button>
          
          <Button
            onClick={() => generateReport('weekly')}
            disabled={generating}
            className="flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            週報告
          </Button>
          
          <Button
            onClick={() => generateReport('monthly')}
            disabled={generating}
            className="flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            月報告
          </Button>
          
          <Button
            onClick={() => setShowCustomForm(true)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            自定義報告
          </Button>
        </div>

        {/* 自定義報告表單 */}
        {showCustomForm && (
          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">自定義報告</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  報告標題
                </label>
                <input
                  type="text"
                  value={customReport.title}
                  onChange={(e) => setCustomReport(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="輸入報告標題"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  開始日期
                </label>
                <input
                  type="date"
                  value={customReport.startDate}
                  onChange={(e) => setCustomReport(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  結束日期
                </label>
                <input
                  type="date"
                  value={customReport.endDate}
                  onChange={(e) => setCustomReport(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={generateCustomReport}
                disabled={generating || !customReport.title || !customReport.startDate || !customReport.endDate}
                size="sm"
              >
                生成報告
              </Button>
              <Button
                onClick={() => {
                  setShowCustomForm(false);
                  setCustomReport({ title: '', startDate: '', endDate: '' });
                }}
                variant="outline"
                size="sm"
              >
                取消
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* 報告列表 */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">報告歷史</h3>
          <Button
            onClick={fetchReports}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            刷新
          </Button>
        </div>

        {reports.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">尚無報告</p>
            <p className="text-sm text-gray-500">點擊上方按鈕生成第一個報告</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <div
                key={report._id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(report.status)}
                    <FileText className="w-5 h-5 text-gray-400" />
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {report.title}
                    </h4>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(report.dateRange.start)} - {formatDate(report.dateRange.end)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(report.generatedAt)}
                      </span>
                      {report.generatedBy && (
                        <span>
                          by {report.generatedBy.displayName || report.generatedBy.username}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(report.status)}
                  
                  {report.status === 'completed' && (
                    <Button
                      onClick={() => downloadReport(report)}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      下載
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 報告洞察 */}
      {reports.some(r => r.status === 'completed' && r.data?.insights) && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">最新洞察</h3>
          <div className="space-y-3">
            {reports
              .filter(r => r.status === 'completed' && r.data?.insights)
              .slice(0, 1)
              .map(report => 
                report.data!.insights.map((insight, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-sm text-blue-800">{insight}</p>
                  </div>
                ))
              )}
          </div>
        </Card>
      )}
    </div>
  );
}