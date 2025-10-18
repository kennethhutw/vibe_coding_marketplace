import { Metadata } from 'next';
import { MainLayout } from '@/components/layout/MainLayout';

export const metadata: Metadata = {
  title: '隱私政策 - Vibe Coding Platform',
  description: 'Vibe Coding Platform 隱私政策和數據保護說明',
};

export default function PrivacyPage() {
  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="prose prose-lg max-w-none">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">隱私政策</h1>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-blue-800 text-sm">
              <strong>最後更新：</strong> 2024年3月1日
            </p>
          </div>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. 概述</h2>
            <p className="text-gray-700 mb-4">
              Vibe Coding Platform（以下簡稱「我們」、「本平台」）致力於保護您的隱私。本隱私政策說明我們如何收集、使用、儲存和保護您的個人資訊。
            </p>
            <p className="text-gray-700">
              使用本平台即表示您同意本隱私政策的條款。如果您不同意本政策，請勿使用我們的服務。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. 我們收集的資訊</h2>
            
            <h3 className="text-xl font-medium text-gray-900 mb-3">2.1 個人資訊</h3>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>姓名、用戶名和顯示名稱</li>
              <li>電子郵件地址</li>
              <li>個人資料照片</li>
              <li>聯繫資訊</li>
              <li>專業技能和經驗</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">2.2 使用資訊</h3>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>瀏覽記錄和互動行為</li>
              <li>設備資訊和 IP 地址</li>
              <li>Cookie 和類似技術收集的資訊</li>
              <li>應用程式使用統計</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">2.3 交易資訊</h3>
            <ul className="list-disc pl-6 text-gray-700">
              <li>付款資訊（通過第三方支付處理商處理）</li>
              <li>交易記錄和發票</li>
              <li>拍賣和投資活動</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. 資訊使用方式</h2>
            <p className="text-gray-700 mb-4">我們使用收集的資訊用於：</p>
            <ul className="list-disc pl-6 text-gray-700">
              <li>提供和改善我們的服務</li>
              <li>處理交易和支付</li>
              <li>與您溝通服務相關事宜</li>
              <li>個性化用戶體驗</li>
              <li>防止欺詐和確保安全</li>
              <li>遵守法律義務</li>
              <li>發送營銷資訊（經您同意）</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. 資訊分享</h2>
            <p className="text-gray-700 mb-4">我們不會出售您的個人資訊。我們可能在以下情況下分享您的資訊：</p>
            <ul className="list-disc pl-6 text-gray-700">
              <li><strong>服務提供商：</strong>與協助我們運營平台的第三方服務商</li>
              <li><strong>法律要求：</strong>遵守法律、法規或法院命令</li>
              <li><strong>安全保護：</strong>保護我們或他人的權利、財產或安全</li>
              <li><strong>業務轉讓：</strong>在合併、收購或資產出售的情況下</li>
              <li><strong>經您同意：</strong>在獲得您明確同意的其他情況下</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. 數據安全</h2>
            <p className="text-gray-700 mb-4">
              我們採用行業標準的安全措施來保護您的個人資訊：
            </p>
            <ul className="list-disc pl-6 text-gray-700">
              <li>SSL/TLS 加密傳輸</li>
              <li>數據加密儲存</li>
              <li>定期安全審計</li>
              <li>訪問控制和身份驗證</li>
              <li>員工安全培訓</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. 您的權利</h2>
            <p className="text-gray-700 mb-4">您對您的個人資訊享有以下權利：</p>
            <ul className="list-disc pl-6 text-gray-700">
              <li><strong>訪問權：</strong>查看我們持有的您的個人資訊</li>
              <li><strong>更正權：</strong>更正不準確或不完整的資訊</li>
              <li><strong>刪除權：</strong>要求刪除您的個人資訊</li>
              <li><strong>限制處理權：</strong>限制我們處理您的資訊</li>
              <li><strong>數據可攜權：</strong>以結構化格式獲取您的資訊</li>
              <li><strong>反對權：</strong>反對某些處理活動</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Cookie 政策</h2>
            <p className="text-gray-700 mb-4">
              我們使用 Cookie 和類似技術來改善您的體驗。您可以通過瀏覽器設置控制 Cookie 的使用。
            </p>
            <p className="text-gray-700">
              詳細的 Cookie 使用說明請參閱我們的 <a href="/cookies" className="text-blue-600 hover:text-blue-800">Cookie 政策</a>。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. 兒童隱私</h2>
            <p className="text-gray-700">
              我們的服務不面向 13 歲以下的兒童。我們不會故意收集 13 歲以下兒童的個人資訊。如果我們發現收集了此類資訊，將立即刪除。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. 國際數據傳輸</h2>
            <p className="text-gray-700">
              您的資訊可能會被傳輸到您所在國家/地區以外的地方進行處理。我們會確保此類傳輸符合適用的數據保護法律。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. 政策更新</h2>
            <p className="text-gray-700">
              我們可能會不時更新本隱私政策。重大變更將通過電子郵件或平台通知告知您。繼續使用我們的服務即表示您接受更新後的政策。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. 聯繫我們</h2>
            <p className="text-gray-700 mb-4">
              如果您對本隱私政策有任何疑問或需要行使您的權利，請通過以下方式聯繫我們：
            </p>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-gray-700 mb-2"><strong>電子郵件：</strong> privacy@vibecoding.com</p>
              <p className="text-gray-700 mb-2"><strong>地址：</strong> [公司地址]</p>
              <p className="text-gray-700"><strong>電話：</strong> [聯繫電話]</p>
            </div>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}