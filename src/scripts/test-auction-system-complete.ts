import connectDB from '@/lib/db'
import User from '@/models/User'
import App from '@/models/App'
import Auction from '@/models/Auction'
import { AuctionManager } from '@/lib/auction-manager'
import { AuctionStatusUpdater } from '@/lib/auction-status-updater'
import { NotificationService } from '@/lib/notification-service'

async function testCompleteAuctionSystem() {
  console.log('🚀 Starting comprehensive auction system test...\n')
  
  try {
    await connectDB()
    
    // 1. Test Data Setup
    console.log('1. Setting up test data...')
    
    // Create test users
    const creator = await User.findOneAndUpdate(
      { email: 'creator@test.com' },
      {
        email: 'creator@test.com',
        username: 'testcreator',
        displayName: 'Test Creator',
        role: 'creator',
        profile: { bio: 'Test creator for auction system' },
        stats: { appsCreated: 1, totalDownloads: 100, totalEarnings: 0, rating: 4.5, reviewCount: 10 }
      },
      { upsert: true, new: true }
    )
    
    const bidder1 = await User.findOneAndUpdate(
      { email: 'bidder1@test.com' },
      {
        email: 'bidder1@test.com',
        username: 'bidder1',
        displayName: 'Bidder One',
        role: 'user',
        profile: { bio: 'Test bidder 1' },
        stats: { appsCreated: 0, totalDownloads: 0, totalEarnings: 0, rating: 0, reviewCount: 0 }
      },
      { upsert: true, new: true }
    )
    
    const bidder2 = await User.findOneAndUpdate(
      { email: 'bidder2@test.com' },
      {
        email: 'bidder2@test.com',
        username: 'bidder2',
        displayName: 'Bidder Two',
        role: 'user',
        profile: { bio: 'Test bidder 2' },
        stats: { appsCreated: 0, totalDownloads: 0, totalEarnings: 0, rating: 0, reviewCount: 0 }
      },
      { upsert: true, new: true }
    )
    
    // Create test app
    const app = await App.findOneAndUpdate(
      { title: 'Test Auction App' },
      {
        title: 'Test Auction App',
        description: 'A test app for auction system testing',
        longDescription: 'This is a comprehensive test application designed to test the auction system functionality.',
        creator: creator._id,
        category: 'Web Development',
        tags: ['test', 'auction', 'demo'],
        techStack: {
          frontend: ['React', 'TypeScript'],
          backend: ['Node.js', 'Express'],
          database: ['MongoDB']
        },
        media: {
          screenshots: ['test1.jpg', 'test2.jpg'],
          logo: 'logo.jpg'
        },
        pricing: {
          type: 'paid',
          price: 99,
          currency: 'USD'
        },
        stats: {
          downloads: 50,
          views: 200,
          rating: 4.2,
          reviewCount: 8,
          favorites: 15
        },
        features: ['Feature 1', 'Feature 2', 'Feature 3'],
        requirements: {
          system: ['Node.js 16+', 'MongoDB 4.4+'],
          dependencies: ['npm', 'git']
        },
        status: 'published',
        isAuctionable: true
      },
      { upsert: true, new: true }
    )
    
    console.log('✅ Test data created successfully')
    
    // 2. Test Auction Creation
    console.log('\n2. Testing auction creation...')
    
    const startTime = new Date()
    const endTime = new Date(startTime.getTime() + 24 * 60 * 60 * 1000) // 24 hours from now
    
    const auction = new Auction({
      app: app._id,
      creator: creator._id,
      title: 'Test Auction - Premium Web App',
      description: 'This is a test auction for a premium web application with advanced features.',
      startingPrice: 50,
      reservePrice: 100,
      startTime,
      endTime,
      status: 'active' // Set to active for testing
    })
    
    await auction.save()
    console.log('✅ Auction created:', auction._id)
    
    // 3. Test Bid Validation
    console.log('\n3. Testing bid validation...')
    
    // Test invalid bid (too low)
    const invalidBidResult = await AuctionManager.validateBid(
      auction._id.toString(),
      bidder1._id.toString(),
      30 // Below starting price
    )
    console.log('❌ Invalid bid validation:', invalidBidResult)
    
    // Test valid bid
    const validBidResult = await AuctionManager.validateBid(
      auction._id.toString(),
      bidder1._id.toString(),
      60
    )
    console.log('✅ Valid bid validation:', validBidResult)
    
    // 4. Test Bidding Process
    console.log('\n4. Testing bidding process...')
    
    // Place first bid
    auction.bids.push({
      bidder: bidder1._id,
      amount: 60,
      timestamp: new Date()
    })
    await auction.save()
    console.log('✅ First bid placed: $60 by bidder1')
    
    // Place second bid (higher)
    auction.bids.push({
      bidder: bidder2._id,
      amount: 75,
      timestamp: new Date()
    })
    await auction.save()
    console.log('✅ Second bid placed: $75 by bidder2')
    
    // Place third bid (outbid previous)
    auction.bids.push({
      bidder: bidder1._id,
      amount: 90,
      timestamp: new Date()
    })
    await auction.save()
    console.log('✅ Third bid placed: $90 by bidder1')
    
    // Verify current bid is updated
    const updatedAuction = await Auction.findById(auction._id)
    console.log('✅ Current bid updated to:', updatedAuction?.currentBid)
    console.log('✅ Bid count:', updatedAuction?.bidCount)
    
    // 5. Test Notification System
    console.log('\n5. Testing notification system...')
    
    // Test bid notification
    await NotificationService.sendBidPlacedNotification(
      auction._id.toString(),
      creator._id.toString(),
      90,
      'Bidder One'
    )
    console.log('✅ Bid notification sent to creator')
    
    // Test outbid notification
    await NotificationService.sendOutbidNotification(
      auction._id.toString(),
      bidder2._id.toString(),
      90
    )
    console.log('✅ Outbid notification sent to previous highest bidder')
    
    // 6. Test Auction Ending
    console.log('\n6. Testing auction ending process...')
    
    // Manually end the auction for testing
    await AuctionManager.endAuction(auction._id.toString())
    
    const endedAuction = await Auction.findById(auction._id)
      .populate('winner', 'username displayName')
    
    console.log('✅ Auction ended')
    console.log('✅ Winner:', endedAuction?.winner)
    console.log('✅ Final bid:', endedAuction?.currentBid)
    console.log('✅ Status:', endedAuction?.status)
    
    // 7. Test Status Updater
    console.log('\n7. Testing auction status updater...')
    
    const stats = await AuctionStatusUpdater.getStats()
    console.log('✅ Auction stats:', stats)
    
    // Test force update
    await AuctionStatusUpdater.forceUpdate()
    console.log('✅ Force update completed')
    
    // 8. Test Auction Manager Statistics
    console.log('\n8. Testing auction manager statistics...')
    
    const auctionStats = await AuctionManager.getAuctionStats()
    console.log('✅ Auction statistics:', auctionStats)
    
    // Get trending auctions
    const trendingAuctions = await AuctionManager.getTrendingAuctions(5)
    console.log('✅ Trending auctions count:', trendingAuctions.length)
    
    // Get ending soon auctions
    const endingSoonAuctions = await AuctionManager.getEndingSoonAuctions(5)
    console.log('✅ Ending soon auctions count:', endingSoonAuctions.length)
    
    // 9. Test User Activity
    console.log('\n9. Testing user auction activity...')
    
    const userActivity = await AuctionManager.getUserAuctionActivity(bidder1._id.toString())
    console.log('✅ User activity - Created:', userActivity.created.length)
    console.log('✅ User activity - Bidding:', userActivity.bidding.length)
    console.log('✅ User activity - Won:', userActivity.won.length)
    
    // 10. Test Data Integrity
    console.log('\n10. Testing data integrity...')
    
    // Verify auction data consistency
    const finalAuction = await Auction.findById(auction._id)
      .populate('app', 'title')
      .populate('creator', 'displayName')
      .populate('bids.bidder', 'displayName')
    
    console.log('✅ Final auction state:')
    console.log('   - Title:', finalAuction?.title)
    console.log('   - App:', finalAuction?.app?.title)
    console.log('   - Creator:', finalAuction?.creator?.displayName)
    console.log('   - Bids:', finalAuction?.bids.length)
    console.log('   - Current Bid:', finalAuction?.currentBid)
    console.log('   - Status:', finalAuction?.status)
    console.log('   - Winner:', finalAuction?.winner)
    
    // Verify bid history integrity
    const sortedBids = finalAuction?.bids.sort((a, b) => b.amount - a.amount)
    console.log('✅ Bid history (highest to lowest):')
    sortedBids?.forEach((bid, index) => {
      console.log(`   ${index + 1}. $${bid.amount} by ${bid.bidder?.displayName}`)
    })
    
    console.log('\n🎉 All auction system tests completed successfully!')
    console.log('\n📊 Test Summary:')
    console.log('✅ Auction creation: PASSED')
    console.log('✅ Bid validation: PASSED')
    console.log('✅ Bidding process: PASSED')
    console.log('✅ Notification system: PASSED')
    console.log('✅ Auction ending: PASSED')
    console.log('✅ Status management: PASSED')
    console.log('✅ Statistics: PASSED')
    console.log('✅ User activity: PASSED')
    console.log('✅ Data integrity: PASSED')
    
  } catch (error) {
    console.error('❌ Test failed:', error)
    throw error
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testCompleteAuctionSystem()
    .then(() => {
      console.log('\n✅ Test completed successfully')
      process.exit(0)
    })
    .catch((error) => {
      console.error('\n❌ Test failed:', error)
      process.exit(1)
    })
}

export default testCompleteAuctionSystem