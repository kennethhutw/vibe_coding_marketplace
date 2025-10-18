'use client'

interface AppTechSpecsProps {
  techStack: {
    frontend?: string[]
    backend?: string[]
    database?: string[]
    deployment?: string[]
  }
  requirements: {
    system: string[]
    dependencies: string[]
  }
  category: string
  tags: string[]
}

export function AppTechSpecs({ techStack, requirements, category, tags }: AppTechSpecsProps) {
  const getTechIcon = (tech: string) => {
    const techLower = tech.toLowerCase()
    
    // Frontend frameworks
    if (techLower.includes('react')) return '⚛️'
    if (techLower.includes('vue')) return '💚'
    if (techLower.includes('angular')) return '🅰️'
    if (techLower.includes('next')) return '▲'
    if (techLower.includes('nuxt')) return '💚'
    
    // Backend
    if (techLower.includes('node')) return '🟢'
    if (techLower.includes('python')) return '🐍'
    if (techLower.includes('java')) return '☕'
    if (techLower.includes('php')) return '🐘'
    if (techLower.includes('go')) return '🐹'
    if (techLower.includes('rust')) return '🦀'
    
    // Databases
    if (techLower.includes('mongo')) return '🍃'
    if (techLower.includes('postgres')) return '🐘'
    if (techLower.includes('mysql')) return '🐬'
    if (techLower.includes('redis')) return '🔴'
    
    // Cloud/Deployment
    if (techLower.includes('aws')) return '☁️'
    if (techLower.includes('azure')) return '☁️'
    if (techLower.includes('gcp')) return '☁️'
    if (techLower.includes('docker')) return '🐳'
    if (techLower.includes('kubernetes')) return '⚙️'
    
    return '🔧'
  }

  const getCategoryIcon = (category: string) => {
    const categoryLower = category.toLowerCase()
    
    if (categoryLower.includes('web')) return '🌐'
    if (categoryLower.includes('mobile')) return '📱'
    if (categoryLower.includes('desktop')) return '💻'
    if (categoryLower.includes('game')) return '🎮'
    if (categoryLower.includes('ai') || categoryLower.includes('ml')) return '🤖'
    if (categoryLower.includes('data')) return '📊'
    if (categoryLower.includes('tool')) return '🛠️'
    if (categoryLower.includes('business')) return '💼'
    
    return '📦'
  }

  return (
    <div className="space-y-6">
      {/* Category and Tags */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h3 className="font-semibold text-gray-900 mb-3">分類標籤</h3>
        
        {/* Category */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{getCategoryIcon(category)}</span>
            <span className="font-medium text-gray-900">類別</span>
          </div>
          <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium capitalize">
            {category}
          </span>
        </div>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🏷️</span>
              <span className="font-medium text-gray-900">標籤</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tech Stack */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h3 className="font-semibold text-gray-900 mb-3">技術棧</h3>
        
        <div className="space-y-4">
          {/* Frontend */}
          {techStack.frontend && techStack.frontend.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">🎨</span>
                <span className="font-medium text-gray-700">前端</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {techStack.frontend.map((tech) => (
                  <span
                    key={tech}
                    className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded text-sm"
                  >
                    <span>{getTechIcon(tech)}</span>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Backend */}
          {techStack.backend && techStack.backend.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">⚙️</span>
                <span className="font-medium text-gray-700">後端</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {techStack.backend.map((tech) => (
                  <span
                    key={tech}
                    className="flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded text-sm"
                  >
                    <span>{getTechIcon(tech)}</span>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Database */}
          {techStack.database && techStack.database.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">🗄️</span>
                <span className="font-medium text-gray-700">數據庫</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {techStack.database.map((tech) => (
                  <span
                    key={tech}
                    className="flex items-center gap-1 px-2 py-1 bg-purple-50 text-purple-700 rounded text-sm"
                  >
                    <span>{getTechIcon(tech)}</span>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Deployment */}
          {techStack.deployment && techStack.deployment.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">🚀</span>
                <span className="font-medium text-gray-700">部署</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {techStack.deployment.map((tech) => (
                  <span
                    key={tech}
                    className="flex items-center gap-1 px-2 py-1 bg-orange-50 text-orange-700 rounded text-sm"
                  >
                    <span>{getTechIcon(tech)}</span>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* System Requirements */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h3 className="font-semibold text-gray-900 mb-3">系統需求</h3>
        
        <div className="space-y-4">
          {/* System Requirements */}
          {requirements.system && requirements.system.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">💻</span>
                <span className="font-medium text-gray-700">系統要求</span>
              </div>
              <ul className="space-y-1">
                {requirements.system.map((req, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-green-500 mt-1">•</span>
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Dependencies */}
          {requirements.dependencies && requirements.dependencies.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">📦</span>
                <span className="font-medium text-gray-700">依賴項目</span>
              </div>
              <ul className="space-y-1">
                {requirements.dependencies.map((dep, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-blue-500 mt-1">•</span>
                    {dep}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Installation Guide */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">📋</span>
            <span className="font-medium text-gray-700">安裝指南</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <ol className="space-y-1 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="font-medium text-gray-900">1.</span>
                確保您的系統符合上述要求
              </li>
              <li className="flex items-start gap-2">
                <span className="font-medium text-gray-900">2.</span>
                下載並安裝所需的依賴項目
              </li>
              <li className="flex items-start gap-2">
                <span className="font-medium text-gray-900">3.</span>
                按照應用程式提供的安裝說明進行操作
              </li>
              <li className="flex items-start gap-2">
                <span className="font-medium text-gray-900">4.</span>
                如遇問題，請查看文檔或聯繫開發者
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}