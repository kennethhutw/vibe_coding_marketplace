/**
 * 測試應用程式詳細頁面功能的腳本
 * 這個腳本可以用來驗證所有 API 端點是否正常工作
 */

const API_BASE = 'http://localhost:3000/api'

interface TestResult {
  endpoint: string
  success: boolean
  error?: string
  data?: any
}

async function testEndpoint(endpoint: string, options?: RequestInit): Promise<TestResult> {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, options)
    const data = await response.json()
    
    return {
      endpoint,
      success: response.ok && data.success,
      data: data.success ? data.data : undefined,
      error: data.success ? undefined : data.error?.message
    }
  } catch (error) {
    return {
      endpoint,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

async function runTests() {
  console.log('🧪 開始測試應用程式詳細頁面功能...\n')

  const tests: Promise<TestResult>[] = []

  // 測試獲取應用程式列表
  tests.push(testEndpoint('/apps?limit=5'))

  // 測試獲取單個應用程式（需要先獲取一個有效的 ID）
  const appsResponse = await testEndpoint('/apps?limit=1')
  if (appsResponse.success && appsResponse.data?.apps?.length > 0) {
    const appId = appsResponse.data.apps[0]._id
    
    // 測試獲取應用程式詳情
    tests.push(testEndpoint(`/apps/${appId}`))
    
    // 測試獲取應用程式評價
    tests.push(testEndpoint(`/reviews?appId=${appId}&limit=5`))
    
    // 測試獲取推薦應用程式
    tests.push(testEndpoint(`/apps/recommendations?exclude=${appId}&category=web-development&limit=3`))
  }

  // 測試無效的應用程式 ID
  tests.push(testEndpoint('/apps/invalid-id'))
  tests.push(testEndpoint('/apps/507f1f77bcf86cd799439011')) // 有效格式但不存在的 ID

  const results = await Promise.all(tests)

  console.log('📊 測試結果：\n')
  
  let passCount = 0
  let failCount = 0

  results.forEach((result, index) => {
    const status = result.success ? '✅ PASS' : '❌ FAIL'
    const message = result.error ? ` - ${result.error}` : ''
    
    console.log(`${index + 1}. ${status} ${result.endpoint}${message}`)
    
    if (result.success) {
      passCount++
    } else {
      failCount++
    }
  })

  console.log(`\n📈 總結：`)
  console.log(`✅ 通過：${passCount}`)
  console.log(`❌ 失敗：${failCount}`)
  console.log(`📊 成功率：${Math.round((passCount / results.length) * 100)}%`)

  if (failCount === 0) {
    console.log('\n🎉 所有測試都通過了！應用程式詳細頁面功能正常。')
  } else {
    console.log('\n⚠️  有一些測試失敗，請檢查相關功能。')
  }
}

// 如果直接運行此腳本
if (require.main === module) {
  runTests().catch(console.error)
}

export { runTests, testEndpoint }