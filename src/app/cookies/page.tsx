import { Metadata } from 'next';
import { MainLayout } from '@/components/layout/MainLayout';

export const metadata: Metadata = {
  title: 'Cookie 政策 - Vibe Coding Platform',
  description: 'Vibe Coding Platform Cookie 使用政策和管理說明',
};

export default function CookiesPage() {
  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="prose prose-lg max-w-none">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Cookie 政策</h1>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-blue-800 text-sm">
              <strong>最後更新：</strong> 2024年3月1日
            </p>
          </div>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. 什麼是 Cookie</h2>
            <p className="text-gray-700 mb-4">
              Cookie 是當您訪問網站時儲存在您設備上的小型文字檔案。它們被廣泛用於使網站正常運作，提高效率，以及向網站所有者提供資訊。
            </p>
            <p className="text-gray-700">
              Vibe Coding Platform 使用 Cookie 來改善您的瀏覽體驗，提供個性化內容，並分析網站使用情況。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. 我們使用的 Cookie 類型</h2>
            
            <h3 className="text-xl font-medium text-gray-900 mb-3">2.1 必要 Cookie</h3>
            <p className="text-gray-700 mb-4">
              這些 Cookie 對於網站的基本功能是必需的，無法被禁用：
            </p>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li><strong>身份驗證：</strong>記住您的登入狀態</li>
              <li><strong>安全性：</strong>防止跨站請求偽造攻擊</li>
              <li><strong>會話管理：</strong>維護您的會話狀態</li>
              <li><strong>購物車：</strong>記住您的選擇和偏好</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">2.2 功能性 Cookie</h3>
            <p className="text-gray-700 mb-4">
              這些 Cookie 用於增強網站功能和個性化體驗：
            </p>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li><strong>語言偏好：</strong>記住您選擇的語言</li>
              <li><strong>主題設置：</strong>保存您的顯示偏好</li>
              <li><strong>地區設置：</strong>記住您的位置偏好</li>
              <li><strong>用戶界面：</strong>保存您的界面自定義設置</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">2.3 分析 Cookie</h3>
            <p className="text-gray-700 mb-4">
              這些 Cookie 幫助我們了解訪客如何使用網站：
            </p>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li><strong>Google Analytics：</strong>分析網站流量和用戶行為</li>
              <li><strong>頁面瀏覽：</strong>追蹤最受歡迎的內容</li>
              <li><strong>用戶路徑：</strong>了解用戶的瀏覽路徑</li>
              <li><strong>性能監控：</strong>監控網站性能和錯誤</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">2.4 營銷 Cookie</h3>
            <p className="text-gray-700 mb-4">
              這些 Cookie 用於提供相關的廣告和營銷內容：
            </p>
            <ul className="list-disc pl-6 text-gray-700">
              <li><strong>廣告定向：</strong>顯示相關的廣告內容</li>
              <li><strong>重新定向：</strong>在其他網站上顯示相關廣告</li>
              <li><strong>社交媒體：</strong>整合社交媒體功能</li>
              <li><strong>轉換追蹤：</strong>測量廣告效果</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. 第三方 Cookie</h2>
            <p className="text-gray-700 mb-4">
              我們的網站可能包含來自第三方服務的 Cookie：
            </p>
            
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="border border-gray-300 px-4 py-2 text-left">服務提供商</th>
                    <th className="border border-gray-300 px-4 py-2 text-left">用途</th>
                    <th className="border border-gray-300 px-4 py-2 text-left">類型</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-300 px-4 py-2">Google Analytics</td>
                    <td className="border border-gray-300 px-4 py-2">網站分析</td>
                    <td className="border border-gray-300 px-4 py-2">分析</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-2">Stripe</td>
                    <td className="border border-gray-300 px-4 py-2">支付處理</td>
                    <td className="border border-gray-300 px-4 py-2">必要</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-2">YouTube</td>
                    <td className="border border-gray-300 px-4 py-2">視頻嵌入</td>
                    <td className="border border-gray-300 px-4 py-2">功能性</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-2">Facebook</td>
                    <td className="border border-gray-300 px-4 py-2">社交分享</td>
                    <td className="border border-gray-300 px-4 py-2">營銷</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Cookie 管理</h2>
            
            <h3 className="text-xl font-medium text-gray-900 mb-3">4.1 瀏覽器設置</h3>
            <p className="text-gray-700 mb-4">
              您可以通過瀏覽器設置來管理 Cookie：
            </p>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li><strong>Chrome：</strong>設置 → 隱私和安全 → Cookie 和其他網站數據</li>
              <li><strong>Firefox：</strong>選項 → 隱私與安全 → Cookie 和網站數據</li>
              <li><strong>Safari：</strong>偏好設置 → 隱私 → 管理網站數據</li>
              <li><strong>Edge：</strong>設置 → Cookie 和網站權限</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">4.2 Cookie 偏好中心</h3>
            <p className="text-gray-700 mb-4">
              您可以通過我們的 Cookie 偏好中心來管理您的選擇：
            </p>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
              <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                管理 Cookie 偏好
              </button>
            </div>

            <h3 className="text-xl font-medium text-gray-900 mb-3">4.3 退出分析追蹤</h3>
            <p className="text-gray-700 mb-4">您可以選擇退出特定的分析服務：</p>
            <ul className="list-disc pl-6 text-gray-700">
              <li><a href="https://tools.google.com/dlpage/gaoptout" className="text-blue-600 hover:text-blue-800" target="_blank" rel="noopener noreferrer">Google Analytics 退出</a></li>
              <li><a href="http://optout.aboutads.info/" className="text-blue-600 hover:text-blue-800" target="_blank" rel="noopener noreferrer">廣告聯盟退出</a></li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Cookie 的影響</h2>
            
            <h3 className="text-xl font-medium text-gray-900 mb-3">5.1 禁用 Cookie 的後果</h3>
            <p className="text-gray-700 mb-4">
              如果您選擇禁用某些 Cookie，可能會影響網站功能：
            </p>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>無法保持登入狀態</li>
              <li>個性化設置丟失</li>
              <li>某些功能可能無法正常工作</li>
              <li>需要重複輸入資訊</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">5.2 移動設備</h3>
            <p className="text-gray-700">
              在移動設備上，我們可能使用類似的技術，如本地儲存和設備識別符，來提供類似的功能。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Cookie 保留期限</h2>
            <p className="text-gray-700 mb-4">
              不同類型的 Cookie 有不同的保留期限：
            </p>
            <ul className="list-disc pl-6 text-gray-700">
              <li><strong>會話 Cookie：</strong>瀏覽器關閉時自動刪除</li>
              <li><strong>持久 Cookie：</strong>根據設定的到期日期保留</li>
              <li><strong>必要 Cookie：</strong>通常保留 1-2 年</li>
              <li><strong>分析 Cookie：</strong>通常保留 2 年</li>
              <li><strong>營銷 Cookie：</strong>通常保留 30 天到 2 年</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. 政策更新</h2>
            <p className="text-gray-700">
              我們可能會不時更新本 Cookie 政策。任何重大變更都會在網站上公布，並在適當情況下通過電子郵件通知您。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. 聯繫我們</h2>
            <p className="text-gray-700 mb-4">
              如果您對我們的 Cookie 使用有任何疑問，請聯繫我們：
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