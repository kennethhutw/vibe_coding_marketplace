import { Metadata } from 'next';
import { MainLayout } from '@/components/layout/MainLayout';

export const metadata: Metadata = {
  title: '服務條款 - Vibe Coding Platform',
  description: 'Vibe Coding Platform 服務條款和使用協議',
};

export default function TermsPage() {
  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="prose prose-lg max-w-none">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">服務條款</h1>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-blue-800 text-sm">
              <strong>最後更新：</strong> 2024年3月1日
            </p>
          </div>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. 接受條款</h2>
            <p className="text-gray-700 mb-4">
              歡迎使用 Vibe Coding Platform（以下簡稱「本平台」、「我們」）。通過訪問或使用我們的服務，您同意受本服務條款（以下簡稱「條款」）的約束。
            </p>
            <p className="text-gray-700">
              如果您不同意這些條款，請勿使用我們的服務。我們保留隨時修改這些條款的權利。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. 服務描述</h2>
            <p className="text-gray-700 mb-4">
              Vibe Coding Platform 是一個應用程式展示和交易平台，提供以下服務：
            </p>
            <ul className="list-disc pl-6 text-gray-700">
              <li>應用程式展示和發布</li>
              <li>應用程式拍賣系統</li>
              <li>創作者展示平台</li>
              <li>投資和贊助功能</li>
              <li>許願池需求發布</li>
              <li>社群互動功能</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. 用戶帳戶</h2>
            
            <h3 className="text-xl font-medium text-gray-900 mb-3">3.1 帳戶註冊</h3>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>您必須提供準確、完整的註冊資訊</li>
              <li>您必須年滿 18 歲或在法定監護人同意下使用</li>
              <li>每人只能註冊一個帳戶</li>
              <li>您有責任保護帳戶安全</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">3.2 帳戶責任</h3>
            <ul className="list-disc pl-6 text-gray-700">
              <li>您對帳戶下的所有活動負責</li>
              <li>如發現未經授權使用，請立即通知我們</li>
              <li>我們不對未經授權使用造成的損失負責</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. 用戶行為規範</h2>
            
            <h3 className="text-xl font-medium text-gray-900 mb-3">4.1 禁止行為</h3>
            <p className="text-gray-700 mb-4">您同意不會：</p>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>發布非法、有害、威脅、辱罵或誹謗的內容</li>
              <li>侵犯他人的知識產權</li>
              <li>發布虛假或誤導性資訊</li>
              <li>進行欺詐或非法交易</li>
              <li>干擾或破壞平台運作</li>
              <li>使用自動化工具進行不當操作</li>
              <li>繞過安全措施或訪問限制</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">4.2 內容標準</h3>
            <ul className="list-disc pl-6 text-gray-700">
              <li>所有內容必須符合法律法規</li>
              <li>尊重他人權利和隱私</li>
              <li>不得包含惡意軟體或病毒</li>
              <li>保持專業和建設性的交流</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. 知識產權</h2>
            
            <h3 className="text-xl font-medium text-gray-900 mb-3">5.1 平台內容</h3>
            <p className="text-gray-700 mb-4">
              本平台的設計、文字、圖形、軟體等內容受知識產權法保護，歸我們或相應權利人所有。
            </p>

            <h3 className="text-xl font-medium text-gray-900 mb-3">5.2 用戶內容</h3>
            <ul className="list-disc pl-6 text-gray-700">
              <li>您保留對上傳內容的所有權</li>
              <li>您授予我們使用、展示、分發您內容的許可</li>
              <li>您保證擁有內容的合法權利</li>
              <li>您承擔內容侵權的責任</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. 交易條款</h2>
            
            <h3 className="text-xl font-medium text-gray-900 mb-3">6.1 拍賣規則</h3>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>所有拍賣均為最終銷售</li>
              <li>出價即構成法律約束力</li>
              <li>我們保留取消異常拍賣的權利</li>
              <li>支付必須在規定時間內完成</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">6.2 費用和支付</h3>
            <ul className="list-disc pl-6 text-gray-700">
              <li>我們可能收取交易手續費</li>
              <li>所有費用均以美元計價</li>
              <li>支付通過第三方處理商處理</li>
              <li>退款政策依具體情況而定</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. 隱私保護</h2>
            <p className="text-gray-700">
              我們重視您的隱私。請查閱我們的 <a href="/privacy" className="text-blue-600 hover:text-blue-800">隱私政策</a> 了解我們如何收集、使用和保護您的個人資訊。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. 免責聲明</h2>
            <p className="text-gray-700 mb-4">
              我們的服務按「現狀」提供，不提供任何明示或暗示的保證，包括但不限於：
            </p>
            <ul className="list-disc pl-6 text-gray-700">
              <li>服務的可用性和連續性</li>
              <li>內容的準確性和完整性</li>
              <li>第三方應用程式的品質</li>
              <li>交易的成功完成</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. 責任限制</h2>
            <p className="text-gray-700 mb-4">
              在法律允許的最大範圍內，我們不對以下損失承擔責任：
            </p>
            <ul className="list-disc pl-6 text-gray-700">
              <li>間接、偶然或後果性損失</li>
              <li>利潤損失或業務中斷</li>
              <li>數據丟失或損壞</li>
              <li>第三方行為造成的損失</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. 服務終止</h2>
            
            <h3 className="text-xl font-medium text-gray-900 mb-3">10.1 終止權利</h3>
            <p className="text-gray-700 mb-4">我們保留在以下情況下終止您的帳戶的權利：</p>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>違反本條款</li>
              <li>進行欺詐或非法活動</li>
              <li>長期不活躍</li>
              <li>其他我們認為必要的情況</li>
            </ul>

            <h3 className="text-xl font-medium text-gray-900 mb-3">10.2 終止後果</h3>
            <ul className="list-disc pl-6 text-gray-700">
              <li>您將失去訪問服務的權利</li>
              <li>您的內容可能被刪除</li>
              <li>未完成的交易可能被取消</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. 爭議解決</h2>
            <p className="text-gray-700 mb-4">
              因使用本服務產生的爭議，雙方應首先通過友好協商解決。如協商不成，應提交至有管轄權的法院解決。
            </p>
            <p className="text-gray-700">
              本條款受 [適用法律] 管轄，並按其解釋。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. 條款修改</h2>
            <p className="text-gray-700">
              我們保留隨時修改本條款的權利。重大修改將提前通知用戶。繼續使用服務即表示您接受修改後的條款。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">13. 聯繫資訊</h2>
            <p className="text-gray-700 mb-4">
              如果您對本條款有任何疑問，請聯繫我們：
            </p>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-gray-700 mb-2"><strong>電子郵件：</strong> legal@vibecoding.com</p>
              <p className="text-gray-700 mb-2"><strong>地址：</strong> [公司地址]</p>
              <p className="text-gray-700"><strong>電話：</strong> [聯繫電話]</p>
            </div>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}