#!/usr/bin/env tsx

import { execSync } from 'child_process'
import { existsSync } from 'fs'
import chalk from 'chalk'

interface TestConfig {
  name: string
  command: string
  description: string
  required: boolean
}

const testSuites: TestConfig[] = [
  {
    name: 'unit',
    command: 'npm run test:unit',
    description: 'Unit tests for utilities, validations, and core logic',
    required: true
  },
  {
    name: 'components',
    command: 'npm run test:component',
    description: 'Component tests for React components',
    required: true
  },
  {
    name: 'api',
    command: 'npm run test:api',
    description: 'API endpoint tests',
    required: true
  },
  {
    name: 'integration',
    command: 'npm run test:integration',
    description: 'Integration tests for complete workflows',
    required: true
  },
  {
    name: 'e2e',
    command: 'npm run test:e2e',
    description: 'End-to-end tests with Playwright',
    required: false
  }
]

interface TestResult {
  name: string
  success: boolean
  duration: number
  error?: string
}

class TestRunner {
  private results: TestResult[] = []

  async runAllTests(): Promise<void> {
    console.log(chalk.blue.bold('🧪 Starting Vibe Coding Platform Test Suite\n'))

    for (const suite of testSuites) {
      await this.runTestSuite(suite)
    }

    this.printSummary()
  }

  async runTestSuite(config: TestConfig): Promise<void> {
    console.log(chalk.yellow(`Running ${config.name} tests...`))
    console.log(chalk.gray(`Description: ${config.description}`))

    const startTime = Date.now()

    try {
      execSync(config.command, { 
        stdio: 'inherit',
        timeout: 300000 // 5 minutes timeout
      })

      const duration = Date.now() - startTime
      this.results.push({
        name: config.name,
        success: true,
        duration
      })

      console.log(chalk.green(`✅ ${config.name} tests passed (${duration}ms)\n`))
    } catch (error) {
      const duration = Date.now() - startTime
      this.results.push({
        name: config.name,
        success: false,
        duration,
        error: error instanceof Error ? error.message : String(error)
      })

      console.log(chalk.red(`❌ ${config.name} tests failed (${duration}ms)`))
      
      if (config.required) {
        console.log(chalk.red(`Required test suite failed. Stopping execution.\n`))
        this.printSummary()
        process.exit(1)
      } else {
        console.log(chalk.yellow(`Optional test suite failed. Continuing...\n`))
      }
    }
  }

  printSummary(): void {
    console.log(chalk.blue.bold('\n📊 Test Summary'))
    console.log('='.repeat(50))

    const passed = this.results.filter(r => r.success).length
    const failed = this.results.filter(r => !r.success).length
    const total = this.results.length

    console.log(`Total test suites: ${total}`)
    console.log(chalk.green(`Passed: ${passed}`))
    console.log(chalk.red(`Failed: ${failed}`))

    console.log('\nDetailed Results:')
    this.results.forEach(result => {
      const status = result.success ? chalk.green('✅ PASS') : chalk.red('❌ FAIL')
      const duration = chalk.gray(`(${result.duration}ms)`)
      console.log(`${status} ${result.name} ${duration}`)
      
      if (result.error) {
        console.log(chalk.red(`  Error: ${result.error}`))
      }
    })

    const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0)
    console.log(chalk.blue(`\nTotal execution time: ${totalDuration}ms`))

    if (failed > 0) {
      console.log(chalk.red('\n❌ Some tests failed. Please check the output above.'))
      process.exit(1)
    } else {
      console.log(chalk.green('\n🎉 All tests passed successfully!'))
    }
  }

  async runCoverage(): Promise<void> {
    console.log(chalk.blue.bold('📈 Generating test coverage report...\n'))

    try {
      execSync('npm run test:coverage', { stdio: 'inherit' })
      console.log(chalk.green('✅ Coverage report generated successfully'))
    } catch (error) {
      console.log(chalk.red('❌ Failed to generate coverage report'))
      console.error(error)
    }
  }

  async checkTestEnvironment(): Promise<boolean> {
    console.log(chalk.blue('🔍 Checking test environment...\n'))

    const checks = [
      {
        name: 'Node.js version',
        check: () => {
          const version = process.version
          const major = parseInt(version.slice(1).split('.')[0])
          return major >= 18
        },
        message: 'Node.js 18+ required'
      },
      {
        name: 'Package.json exists',
        check: () => existsSync('package.json'),
        message: 'package.json not found'
      },
      {
        name: 'Test configuration files',
        check: () => existsSync('vitest.config.ts') && existsSync('playwright.config.ts'),
        message: 'Test configuration files missing'
      },
      {
        name: 'Test directories',
        check: () => existsSync('src/test'),
        message: 'Test directory not found'
      }
    ]

    let allPassed = true

    for (const check of checks) {
      const passed = check.check()
      const status = passed ? chalk.green('✅') : chalk.red('❌')
      console.log(`${status} ${check.name}`)
      
      if (!passed) {
        console.log(chalk.red(`   ${check.message}`))
        allPassed = false
      }
    }

    if (!allPassed) {
      console.log(chalk.red('\n❌ Environment check failed. Please fix the issues above.'))
      return false
    }

    console.log(chalk.green('\n✅ Environment check passed\n'))
    return true
  }
}

async function main() {
  const args = process.argv.slice(2)
  const runner = new TestRunner()

  // Check if specific test suite is requested
  if (args.length > 0) {
    const suiteName = args[0]
    const suite = testSuites.find(s => s.name === suiteName)
    
    if (!suite) {
      console.log(chalk.red(`❌ Unknown test suite: ${suiteName}`))
      console.log(chalk.yellow('Available test suites:'))
      testSuites.forEach(s => console.log(`  - ${s.name}: ${s.description}`))
      process.exit(1)
    }

    console.log(chalk.blue(`🧪 Running ${suite.name} tests only\n`))
    await runner.runTestSuite(suite)
    return
  }

  // Check environment before running tests
  const envOk = await runner.checkTestEnvironment()
  if (!envOk) {
    process.exit(1)
  }

  // Run all tests
  await runner.runAllTests()

  // Generate coverage report if all tests passed
  if (args.includes('--coverage')) {
    await runner.runCoverage()
  }
}

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error(chalk.red('Uncaught Exception:'), error)
  process.exit(1)
})

process.on('unhandledRejection', (reason) => {
  console.error(chalk.red('Unhandled Rejection:'), reason)
  process.exit(1)
})

// Run the test runner
main().catch((error) => {
  console.error(chalk.red('Test runner failed:'), error)
  process.exit(1)
})