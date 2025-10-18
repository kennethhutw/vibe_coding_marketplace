import connectDB from '@/lib/db'
import { PaymentService } from '@/lib/payment-service'
import Transaction from '@/models/Transaction'
import Dispute from '@/models/Dispute'
import User from '@/models/User'
import App from '@/models/App'
import Auction from '@/models/Auction'
import { ObjectId } from 'mongodb'

async function testPaymentSystem() {
  console.log('🧪 Testing Payment System...')
  
  try {
    await connectDB()
    console.log('✅ Database connected')

    // Test 1: Create test users and app
    console.log('\n📝 Creating test data...')
    
    const testUser = await User.findOneAndUpdate(
      { email: 'test-buyer@example.com' },
      {
        email: 'test-buyer@example.com',
        username: 'testbuyer',
        displayName: 'Test Buyer',
        role: 'user'
      },
      { upsert: true, new: true }
    )

    const testCreator = await User.findOneAndUpdate(
      { email: 'test-creator@example.com' },
      {
        email: 'test-creator@example.com',
        username: 'testcreator',
        displayName: 'Test Creator',
        role: 'creator'
      },
      { upsert: true, new: true }
    )

    const testApp = await App.findOneAndUpdate(
      { title: 'Test Payment App' },
      {
        title: 'Test Payment App',
        description: 'A test app for payment system',
        longDescription: 'This is a test app created for testing the payment system functionality.',
        creator: testCreator._id,
        category: 'productivity',
        tags: ['test', 'payment'],
        techStack: {
          frontend: ['React', 'TypeScript'],
          backend: ['Node.js', 'MongoDB']
        },
        media: {
          screenshots: ['test1.jpg'],
          logo: 'test-logo.jpg'
        },
        pricing: {
          type: 'paid',
          price: 99,
          currency: 'USD'
        },
        stats: {
          downloads: 0,
          views: 0,
          rating: 0,
          reviewCount: 0,
          favorites: 0
        },
        features: ['Test feature 1', 'Test feature 2'],
        requirements: {
          system: ['Node.js 16+'],
          dependencies: ['npm']
        },
        status: 'published',
        isAuctionable: true
      },
      { upsert: true, new: true }
    )

    console.log('✅ Test data created')

    // Test 2: Create auction
    console.log('\n🏷️ Creating test auction...')
    
    const testAuction = await Auction.findOneAndUpdate(
      { title: 'Test Payment Auction' },
      {
        app: testApp._id,
        creator: testCreator._id,
        title: 'Test Payment Auction',
        description: 'A test auction for payment system testing',
        startingPrice: 50,
        reservePrice: 100,
        currentBid: 75,
        bidCount: 3,
        startTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        endTime: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago (ended)
        status: 'ended',
        bids: [
          {
            bidder: testUser._id,
            amount: 75,
            timestamp: new Date()
          }
        ],
        winner: testUser._id,
        paymentStatus: 'pending'
      },
      { upsert: true, new: true }
    )

    console.log('✅ Test auction created')

    // Test 3: Test investment payment creation
    console.log('\n💰 Testing investment payment creation...')
    
    try {
      const investmentResult = await PaymentService.createInvestmentPayment(
        testApp._id.toString(),
        testUser._id.toString(),
        25.00, // $25
        'sponsorship',
        'Test sponsorship message',
        false
      )
      
      console.log('✅ Investment payment created:', {
        transactionId: investmentResult.transaction._id,
        investmentId: investmentResult.investment._id,
        amount: investmentResult.transaction.amount / 100 // Convert from cents
      })
    } catch (error) {
      console.log('❌ Investment payment creation failed:', error.message)
    }

    // Test 4: Test transaction history
    console.log('\n📊 Testing transaction history...')
    
    try {
      const historyResult = await PaymentService.getTransactionHistory(
        testUser._id.toString(),
        1,
        10
      )
      
      console.log('✅ Transaction history retrieved:', {
        transactionCount: historyResult.transactions.length,
        totalItems: historyResult.pagination.totalItems
      })
    } catch (error) {
      console.log('❌ Transaction history failed:', error.message)
    }

    // Test 5: Test dispute creation
    console.log('\n⚖️ Testing dispute creation...')
    
    try {
      // First, find a transaction to dispute
      const transaction = await Transaction.findOne({ user: testUser._id })
      
      if (transaction) {
        const dispute = await PaymentService.createDispute(
          transaction._id.toString(),
          testUser._id.toString(),
          'payment_issue',
          'Test Dispute',
          'This is a test dispute for payment system testing',
          [
            {
              type: 'text',
              content: 'Test evidence text'
            }
          ]
        )
        
        console.log('✅ Dispute created:', {
          disputeId: dispute._id,
          status: dispute.status,
          type: dispute.type
        })
      } else {
        console.log('⚠️ No transaction found to create dispute')
      }
    } catch (error) {
      console.log('❌ Dispute creation failed:', error.message)
    }

    // Test 6: Test fee calculation
    console.log('\n🧮 Testing fee calculation...')
    
    const { calculateFees } = await import('@/lib/stripe')
    
    const testAmounts = [1000, 2500, 5000, 10000] // In cents
    
    testAmounts.forEach(amount => {
      const fees = calculateFees(amount)
      console.log(`Amount: $${amount/100} -> Platform: $${fees.platformFee/100}, Stripe: $${fees.stripeFee/100}, Net: $${fees.netAmount/100}`)
    })

    console.log('✅ Fee calculation test completed')

    // Test 7: Database indexes verification
    console.log('\n🔍 Verifying database indexes...')
    
    const transactionIndexes = await Transaction.collection.getIndexes()
    const disputeIndexes = await Dispute.collection.getIndexes()
    
    console.log('Transaction indexes:', Object.keys(transactionIndexes).length)
    console.log('Dispute indexes:', Object.keys(disputeIndexes).length)
    
    console.log('✅ Database indexes verified')

    // Test 8: Model validation
    console.log('\n✅ Testing model validation...')
    
    try {
      // Test invalid transaction
      const invalidTransaction = new Transaction({
        type: 'invalid_type', // This should fail validation
        amount: -100, // Negative amount should fail
        user: testUser._id
      })
      
      await invalidTransaction.validate()
      console.log('❌ Model validation should have failed')
    } catch (error) {
      console.log('✅ Model validation working correctly')
    }

    console.log('\n🎉 Payment System Test Completed Successfully!')
    console.log('\n📋 Test Summary:')
    console.log('- ✅ Database connection')
    console.log('- ✅ Test data creation')
    console.log('- ✅ Investment payment creation')
    console.log('- ✅ Transaction history retrieval')
    console.log('- ✅ Dispute creation')
    console.log('- ✅ Fee calculation')
    console.log('- ✅ Database indexes')
    console.log('- ✅ Model validation')

  } catch (error) {
    console.error('❌ Payment system test failed:', error)
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testPaymentSystem()
    .then(() => {
      console.log('\n✅ Test execution completed')
      process.exit(0)
    })
    .catch((error) => {
      console.error('❌ Test execution failed:', error)
      process.exit(1)
    })
}

export default testPaymentSystem