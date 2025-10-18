import { describe, it, expect } from 'vitest'
import { 
  formatPrice, 
  formatDate, 
  formatTimeAgo, 
  slugify, 
  truncateText,
  validateEmail,
  validatePassword,
  generateId,
  debounce,
  throttle,
  cn
} from '@/lib/utils'

describe('Utils', () => {
  describe('formatPrice', () => {
    it('should format USD prices correctly', () => {
      expect(formatPrice(1000, 'USD')).toBe('$1,000.00')
      expect(formatPrice(99.99, 'USD')).toBe('$99.99')
      expect(formatPrice(0, 'USD')).toBe('$0.00')
      expect(formatPrice(1234567.89, 'USD')).toBe('$1,234,567.89')
    })

    it('should handle different currencies', () => {
      expect(formatPrice(1000, 'EUR')).toBe('€1,000.00')
      expect(formatPrice(1000, 'JPY')).toBe('¥1,000')
    })

    it('should handle invalid inputs', () => {
      expect(formatPrice(-100, 'USD')).toBe('-$100.00')
      expect(formatPrice(NaN, 'USD')).toBe('$0.00')
    })
  })

  describe('formatDate', () => {
    it('should format dates correctly', () => {
      const date = new Date('2024-01-15T10:30:00Z')
      expect(formatDate(date)).toMatch(/Jan 15, 2024/)
    })

    it('should handle different formats', () => {
      const date = new Date('2024-01-15T10:30:00Z')
      expect(formatDate(date, 'short')).toMatch(/1\/15\/2024/)
      expect(formatDate(date, 'long')).toMatch(/January 15, 2024/)
    })
  })

  describe('formatTimeAgo', () => {
    it('should format recent times correctly', () => {
      const now = new Date()
      const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000)
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)

      expect(formatTimeAgo(fiveMinutesAgo)).toBe('5 minutes ago')
      expect(formatTimeAgo(oneHourAgo)).toBe('1 hour ago')
      expect(formatTimeAgo(oneDayAgo)).toBe('1 day ago')
    })

    it('should handle future dates', () => {
      const future = new Date(Date.now() + 60 * 60 * 1000)
      expect(formatTimeAgo(future)).toBe('in 1 hour')
    })
  })

  describe('slugify', () => {
    it('should create valid slugs', () => {
      expect(slugify('Hello World')).toBe('hello-world')
      expect(slugify('Test App 123!')).toBe('test-app-123')
      expect(slugify('Special Characters @#$%')).toBe('special-characters')
    })

    it('should handle edge cases', () => {
      expect(slugify('')).toBe('')
      expect(slugify('   ')).toBe('')
      expect(slugify('123')).toBe('123')
    })
  })

  describe('truncateText', () => {
    it('should truncate long text', () => {
      const longText = 'This is a very long text that should be truncated'
      expect(truncateText(longText, 20)).toBe('This is a very long...')
    })

    it('should not truncate short text', () => {
      const shortText = 'Short text'
      expect(truncateText(shortText, 20)).toBe('Short text')
    })

    it('should handle custom suffix', () => {
      const text = 'This is a long text'
      expect(truncateText(text, 10, ' [more]')).toBe('This is a [more]')
    })
  })

  describe('validateEmail', () => {
    it('should validate correct emails', () => {
      expect(validateEmail('test@example.com')).toBe(true)
      expect(validateEmail('user.name+tag@domain.co.uk')).toBe(true)
    })

    it('should reject invalid emails', () => {
      expect(validateEmail('invalid-email')).toBe(false)
      expect(validateEmail('test@')).toBe(false)
      expect(validateEmail('@domain.com')).toBe(false)
      expect(validateEmail('')).toBe(false)
    })
  })

  describe('validatePassword', () => {
    it('should validate strong passwords', () => {
      expect(validatePassword('StrongPass123!')).toBe(true)
      expect(validatePassword('AnotherGood1@')).toBe(true)
    })

    it('should reject weak passwords', () => {
      expect(validatePassword('weak')).toBe(false)
      expect(validatePassword('12345678')).toBe(false)
      expect(validatePassword('password')).toBe(false)
      expect(validatePassword('PASSWORD')).toBe(false)
    })
  })

  describe('generateId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateId()
      const id2 = generateId()
      
      expect(id1).not.toBe(id2)
      expect(typeof id1).toBe('string')
      expect(id1.length).toBeGreaterThan(0)
    })

    it('should generate IDs with specified length', () => {
      const id = generateId(10)
      expect(id.length).toBe(10)
    })
  })

  describe('debounce', () => {
    it('should debounce function calls', (done) => {
      let callCount = 0
      const debouncedFn = debounce(() => {
        callCount++
      }, 100)

      // Call multiple times quickly
      debouncedFn()
      debouncedFn()
      debouncedFn()

      // Should only be called once after delay
      setTimeout(() => {
        expect(callCount).toBe(1)
        done()
      }, 150)
    })
  })

  describe('throttle', () => {
    it('should throttle function calls', (done) => {
      let callCount = 0
      const throttledFn = throttle(() => {
        callCount++
      }, 100)

      // Call multiple times
      throttledFn()
      throttledFn()
      throttledFn()

      // Should be called immediately once
      expect(callCount).toBe(1)

      setTimeout(() => {
        throttledFn()
        expect(callCount).toBe(2)
        done()
      }, 150)
    })
  })

  describe('cn (className utility)', () => {
    it('should merge class names correctly', () => {
      expect(cn('class1', 'class2')).toBe('class1 class2')
      expect(cn('class1', undefined, 'class2')).toBe('class1 class2')
      expect(cn('class1', false && 'class2', 'class3')).toBe('class1 class3')
    })

    it('should handle conditional classes', () => {
      expect(cn('base', true && 'active', false && 'inactive')).toBe('base active')
    })
  })
})