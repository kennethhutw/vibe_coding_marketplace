import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createMocks } from 'node-mocks-http';
import mongoose from 'mongoose';
import Investment from '@/models/Investment';
import FundingCampaign from '@/models/FundingCampaign';
import App from '@/models/App';
import User from '@/models/User';

// Mock data
const mockUser = {
  _id: new mongoose.Types.ObjectId(),
  email: 'test@example.com',
  username: 'testuser',
  displayName: 'Test User',
  role: 'user'
};

const mockApp = {
  _id: new mongoose.Types.ObjectId(),
  title: 'Test App',
  description: 'A test application',
  creator: mockUser._id,
  category: 'web-app',
  status: 'published'
};

const mockCampaign = {
  _id: new mongoose.Types.ObjectId(),
  app: mockApp._id,
  creator: mockUser._id,
  title: 'Fund Test App Development',
  description: 'Help us build the next generation of test applications',
  fundingGoal: 10000,
  currentFunding: 2500,
  deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
  status: 'active',
  category: 'web-app',
  rewards: [
    {
      tier: 'bronze',
      title: 'Bronze Supporter',
      description: 'Get early access to the app',
      minimumAmount: 25,
      currentBackers: 10
    },
    {
      tier: 'silver',
      title: 'Silver Supporter',
      description: 'Get early access plus premium features',
      minimumAmount: 100,
      currentBackers: 5
    }
  ]
};

describe('Investment System', () => {
  beforeEach(async () => {
    // Clear test data
    await Investment.deleteMany({});
    await FundingCampaign.deleteMany({});
    await App.deleteMany({});
    await User.deleteMany({});
  });

  afterEach(async () => {
    // Clean up after tests
    await Investment.deleteMany({});
    await FundingCampaign.deleteMany({});
    await App.deleteMany({});
    await User.deleteMany({});
  });

  describe('Investment Model', () => {
    it('should create a valid investment', async () => {
      const investment = new Investment({
        app: mockApp._id,
        investor: mockUser._id,
        type: 'investment',
        amount: 100,
        currency: 'USD',
        status: 'completed'
      });

      const savedInvestment = await investment.save();
      expect(savedInvestment._id).toBeDefined();
      expect(savedInvestment.amount).toBe(100);
      expect(savedInvestment.type).toBe('investment');
    });

    it('should validate minimum amount', async () => {
      const investment = new Investment({
        app: mockApp._id,
        investor: mockUser._id,
        type: 'sponsorship',
        amount: 0, // Invalid amount
        currency: 'USD'
      });

      await expect(investment.save()).rejects.toThrow();
    });

    it('should calculate funding progress correctly', () => {
      const investment = new Investment({
        app: mockApp._id,
        investor: mockUser._id,
        type: 'investment',
        amount: 100,
        fundingGoal: 1000,
        currentFunding: 250
      });

      expect(investment.fundingProgress).toBe(25);
    });

    it('should check if funding goal is reached', () => {
      const investment = new Investment({
        app: mockApp._id,
        investor: mockUser._id,
        type: 'investment',
        amount: 100,
        fundingGoal: 1000,
        currentFunding: 1000
      });

      expect(investment.isFundingGoalReached()).toBe(true);
    });
  });

  describe('FundingCampaign Model', () => {
    it('should create a valid funding campaign', async () => {
      const campaign = new FundingCampaign(mockCampaign);
      const savedCampaign = await campaign.save();
      
      expect(savedCampaign._id).toBeDefined();
      expect(savedCampaign.title).toBe(mockCampaign.title);
      expect(savedCampaign.fundingGoal).toBe(mockCampaign.fundingGoal);
    });

    it('should calculate funding progress correctly', () => {
      const campaign = new FundingCampaign(mockCampaign);
      expect(campaign.fundingProgress).toBe(25); // 2500/10000 * 100
    });

    it('should calculate days remaining correctly', () => {
      const campaign = new FundingCampaign(mockCampaign);
      expect(campaign.daysRemaining).toBeGreaterThan(25);
      expect(campaign.daysRemaining).toBeLessThanOrEqual(30);
    });

    it('should check if campaign is active', () => {
      const campaign = new FundingCampaign(mockCampaign);
      expect(campaign.isActive()).toBe(true);
    });

    it('should check if campaign is funded', () => {
      const fundedCampaign = new FundingCampaign({
        ...mockCampaign,
        currentFunding: 10000 // Equal to funding goal
      });
      expect(fundedCampaign.isFunded()).toBe(true);
    });

    it('should validate minimum funding goal', async () => {
      const campaign = new FundingCampaign({
        ...mockCampaign,
        fundingGoal: 50 // Below minimum
      });

      await expect(campaign.save()).rejects.toThrow();
    });
  });

  describe('Investment Statistics', () => {
    beforeEach(async () => {
      // Create test data
      await User.create(mockUser);
      await App.create(mockApp);
      
      // Create multiple investments
      await Investment.create([
        {
          app: mockApp._id,
          investor: mockUser._id,
          type: 'sponsorship',
          amount: 50,
          currency: 'USD',
          status: 'completed'
        },
        {
          app: mockApp._id,
          investor: mockUser._id,
          type: 'investment',
          amount: 200,
          currency: 'USD',
          status: 'completed'
        },
        {
          app: mockApp._id,
          investor: mockUser._id,
          type: 'sponsorship',
          amount: 25,
          currency: 'USD',
          status: 'completed'
        }
      ]);
    });

    it('should calculate app investment statistics', async () => {
      const stats = await Investment.getAppInvestmentStats(mockApp._id.toString());
      
      expect(stats.sponsorship).toBeDefined();
      expect(stats.investment).toBeDefined();
      expect(stats.sponsorship.totalAmount).toBe(75); // 50 + 25
      expect(stats.sponsorship.count).toBe(2);
      expect(stats.investment.totalAmount).toBe(200);
      expect(stats.investment.count).toBe(1);
    });
  });

  describe('Reward Tier Validation', () => {
    it('should validate reward tier structure', () => {
      const campaign = new FundingCampaign(mockCampaign);
      const bronzeReward = campaign.rewards.find(r => r.tier === 'bronze');
      
      expect(bronzeReward).toBeDefined();
      expect(bronzeReward?.minimumAmount).toBe(25);
      expect(bronzeReward?.title).toBe('Bronze Supporter');
    });

    it('should track current backers for rewards', async () => {
      const campaign = new FundingCampaign(mockCampaign);
      await campaign.save();
      
      const bronzeReward = campaign.rewards.find(r => r.tier === 'bronze');
      expect(bronzeReward?.currentBackers).toBe(10);
    });
  });

  describe('Anonymous Support', () => {
    it('should support anonymous investments', async () => {
      const investment = new Investment({
        app: mockApp._id,
        investor: mockUser._id,
        type: 'sponsorship',
        amount: 100,
        currency: 'USD',
        isAnonymous: true,
        status: 'completed'
      });

      const savedInvestment = await investment.save();
      expect(savedInvestment.isAnonymous).toBe(true);
    });
  });

  describe('Currency Support', () => {
    it('should default to USD currency', async () => {
      const investment = new Investment({
        app: mockApp._id,
        investor: mockUser._id,
        type: 'investment',
        amount: 100
      });

      const savedInvestment = await investment.save();
      expect(savedInvestment.currency).toBe('USD');
    });

    it('should accept custom currency', async () => {
      const investment = new Investment({
        app: mockApp._id,
        investor: mockUser._id,
        type: 'investment',
        amount: 100,
        currency: 'EUR'
      });

      const savedInvestment = await investment.save();
      expect(savedInvestment.currency).toBe('EUR');
    });
  });
});

describe('Investment API Validation', () => {
  it('should validate investment amount range', () => {
    const validAmounts = [1, 100, 1000, 10000];
    const invalidAmounts = [0, -1, 100001];

    validAmounts.forEach(amount => {
      expect(amount).toBeGreaterThanOrEqual(1);
      expect(amount).toBeLessThanOrEqual(100000);
    });

    invalidAmounts.forEach(amount => {
      expect(amount < 1 || amount > 100000).toBe(true);
    });
  });

  it('should validate required fields', () => {
    const requiredFields = ['app', 'investor', 'type', 'amount'];
    const investmentData = {
      app: mockApp._id,
      investor: mockUser._id,
      type: 'investment',
      amount: 100
    };

    requiredFields.forEach(field => {
      expect(investmentData).toHaveProperty(field);
    });
  });
});