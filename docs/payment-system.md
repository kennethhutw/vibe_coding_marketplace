# Payment and Transaction System

This document describes the comprehensive payment and transaction system implemented for the Vibe Coding Platform.

## Overview

The payment system provides secure, reliable payment processing with the following key features:

- **Stripe Integration**: Full Stripe payment processing with webhooks
- **Escrow System**: Secure fund holding for auction payments
- **Dispute Management**: Complete dispute resolution workflow
- **Receipt Generation**: Automated receipt creation and delivery
- **Fraud Detection**: Advanced security and fraud prevention
- **Refund Processing**: Automated and manual refund capabilities

## Architecture

### Core Components

1. **Payment Processing APIs** (`/api/payments/`)
   - Create payment intents
   - Confirm payments
   - Process refunds
   - Manage escrow

2. **Transaction Management** (`/api/payments/transactions/`)
   - Transaction history
   - Transaction details
   - Status updates

3. **Dispute System** (`/api/disputes/`)
   - Create disputes
   - Manage evidence
   - Resolution workflow

4. **Webhook Processing** (`/api/webhooks/stripe/`)
   - Stripe event handling
   - Automatic status updates
   - Chargeback management

5. **Security Layer** (`/lib/payment-security.ts`)
   - Fraud detection
   - Rate limiting
   - Input validation

## API Endpoints

### Payment Processing

#### Create Payment Intent
```http
POST /api/payments/create-intent
Content-Type: application/json

{
  "type": "auction|investment|sponsorship",
  "amount": 100.00,
  "currency": "USD",
  "relatedEntityId": "entity_id",
  "description": "Payment description"
}
```

#### Confirm Payment
```http
POST /api/payments/confirm
Content-Type: application/json

{
  "paymentIntentId": "pi_...",
  "transactionId": "tx_..."
}
```

#### Process Refund
```http
POST /api/payments/refund
Content-Type: application/json

{
  "transactionId": "tx_...",
  "amount": 50.00,
  "reason": "requested_by_customer"
}
```

### Transaction Management

#### Get Transactions
```http
GET /api/payments/transactions?page=1&limit=20&type=auction_payment&status=completed
```

#### Get Transaction Details
```http
GET /api/payments/transactions/{id}
```

### Dispute Management

#### Create Dispute
```http
POST /api/disputes
Content-Type: application/json

{
  "transactionId": "tx_...",
  "type": "payment_issue",
  "title": "Payment not received",
  "description": "Detailed description...",
  "evidence": [
    {
      "type": "text",
      "content": "Additional context..."
    }
  ]
}
```

#### Get Disputes
```http
GET /api/disputes?status=open&page=1&limit=20
```

### Escrow Management

#### Release Escrow
```http
POST /api/payments/escrow
Content-Type: application/json

{
  "transactionId": "tx_...",
  "action": "release",
  "reason": "Delivery confirmed"
}
```

#### Extend Escrow
```http
POST /api/payments/escrow
Content-Type: application/json

{
  "transactionId": "tx_...",
  "action": "extend",
  "extensionDays": 3,
  "reason": "Need more time for delivery"
}
```

### Receipt Generation

#### Get Receipt
```http
GET /api/payments/receipts/{transactionId}?format=html
```

## Data Models

### Transaction
```typescript
interface Transaction {
  _id: string
  type: 'auction_payment' | 'investment' | 'sponsorship' | 'refund'
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded'
  amount: number // in cents
  currency: string
  fees: {
    platform: number
    payment: number
    total: number
  }
  user: ObjectId
  relatedEntity: {
    type: 'auction' | 'app' | 'investment'
    id: ObjectId
  }
  paymentMethod: {
    type: 'card' | 'bank_transfer' | 'wallet'
    last4?: string
    brand?: string
    country?: string
  }
  stripePaymentIntentId?: string
  stripeChargeId?: string
  escrowStatus?: 'held' | 'released' | 'disputed'
  escrowReleaseDate?: Date
  receiptUrl?: string
  invoiceNumber: string
  description: string
  disputeId?: ObjectId
  disputeStatus?: 'none' | 'open' | 'resolved' | 'escalated'
  createdAt: Date
  updatedAt: Date
}
```

### Dispute
```typescript
interface Dispute {
  _id: string
  transaction: ObjectId
  initiator: ObjectId
  respondent: ObjectId
  type: 'payment_issue' | 'delivery_issue' | 'quality_issue' | 'fraud' | 'other'
  status: 'open' | 'investigating' | 'resolved' | 'escalated' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  title: string
  description: string
  evidence: Array<{
    type: 'text' | 'image' | 'document' | 'link'
    content: string
    uploadedAt: Date
    uploadedBy: ObjectId
  }>
  resolution?: {
    type: 'refund' | 'partial_refund' | 'no_action' | 'mediation'
    amount?: number
    reason: string
    resolvedBy: ObjectId
    resolvedAt: Date
  }
  messages: Array<{
    sender: ObjectId
    message: string
    timestamp: Date
    isInternal: boolean
  }>
  createdAt: Date
  updatedAt: Date
}
```

## Security Features

### Fraud Detection
- **Pattern Recognition**: Detects suspicious payment patterns
- **Rate Limiting**: Prevents abuse with configurable limits
- **Amount Validation**: Enforces minimum/maximum transaction amounts
- **User Behavior Analysis**: Monitors for unusual activity

### Input Validation
- **Sanitization**: Cleans all user inputs
- **Schema Validation**: Uses Zod for strict type checking
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Input sanitization and output encoding

### Payment Security
- **PCI Compliance**: Stripe handles sensitive card data
- **Webhook Verification**: Cryptographic signature verification
- **Secure References**: Generated transaction references
- **Audit Logging**: Comprehensive transaction logging

## Escrow System

### How It Works
1. **Payment Hold**: Auction payments are held in escrow for 7 days
2. **Automatic Release**: Funds released automatically after hold period
3. **Manual Release**: Buyer can release funds early
4. **Dispute Protection**: Funds held during dispute resolution

### Escrow Actions
- **Release**: Release funds to seller
- **Extend**: Extend hold period (buyer only)
- **Dispute**: Initiate dispute process

## Dispute Resolution

### Dispute Types
- **Payment Issue**: Problems with payment processing
- **Delivery Issue**: Non-delivery or late delivery
- **Quality Issue**: Product doesn't match description
- **Fraud**: Suspected fraudulent activity
- **Other**: Other issues not covered above

### Resolution Process
1. **Creation**: User creates dispute with evidence
2. **Investigation**: Admin reviews dispute and evidence
3. **Communication**: Parties can exchange messages
4. **Resolution**: Admin decides on resolution action
5. **Implementation**: Refunds or other actions are processed

## Receipt System

### Features
- **Automatic Generation**: Receipts created for all completed transactions
- **HTML Format**: Professional, printable receipts
- **Comprehensive Details**: All transaction information included
- **Download Support**: Users can download receipts anytime

### Receipt Contents
- Company and customer information
- Transaction details and description
- Payment method information
- Fee breakdown
- Escrow information (if applicable)
- Legal disclaimers

## Error Handling

### Error Types
- **Validation Errors**: Invalid input data
- **Authentication Errors**: Unauthorized access
- **Payment Errors**: Stripe processing failures
- **Business Logic Errors**: Rule violations
- **System Errors**: Unexpected failures

### Error Response Format
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {}
}
```

## Webhook Events

### Stripe Webhooks
- `payment_intent.succeeded`: Payment completed successfully
- `payment_intent.payment_failed`: Payment failed
- `payment_intent.canceled`: Payment canceled
- `charge.dispute.created`: Chargeback initiated
- `charge.dispute.updated`: Chargeback status changed

### Event Processing
1. **Signature Verification**: Verify webhook authenticity
2. **Event Handling**: Process event based on type
3. **Database Updates**: Update transaction status
4. **Notifications**: Send user notifications if needed

## Configuration

### Environment Variables
```bash
# Stripe
STRIPE_SECRET_KEY=sk_...
STRIPE_PUBLISHABLE_KEY=pk_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Payment Settings
PLATFORM_FEE_PERCENTAGE=0.05
ESCROW_HOLD_PERIOD_DAYS=7
MAX_TRANSACTION_AMOUNT=100000

# Security
FRAUD_DETECTION_ENABLED=true
FRAUD_RISK_THRESHOLD=50
```

### Fee Structure
- **Platform Fee**: 5% of transaction amount
- **Stripe Fee**: 2.9% + $0.30 per transaction
- **Total Fees**: Automatically calculated and displayed

## Testing

### Test Cards (Stripe)
```
# Successful payment
4242424242424242

# Declined payment
4000000000000002

# Requires authentication
4000002500003155

# Insufficient funds
4000000000009995
```

### Test Scenarios
1. **Successful Payment Flow**
2. **Failed Payment Handling**
3. **Refund Processing**
4. **Dispute Creation and Resolution**
5. **Escrow Management**
6. **Webhook Processing**

## Monitoring and Analytics

### Key Metrics
- **Transaction Volume**: Total payment volume
- **Success Rate**: Percentage of successful payments
- **Dispute Rate**: Percentage of transactions disputed
- **Refund Rate**: Percentage of transactions refunded
- **Fraud Detection**: Number of flagged transactions

### Logging
- All payment events are logged
- Error tracking and alerting
- Performance monitoring
- Security event logging

## Deployment Considerations

### Production Setup
1. **Stripe Live Keys**: Use production Stripe keys
2. **Webhook Endpoints**: Configure production webhook URLs
3. **SSL Certificates**: Ensure HTTPS for all payment pages
4. **Database Backups**: Regular transaction data backups
5. **Monitoring**: Set up payment monitoring and alerts

### Security Checklist
- [ ] Stripe keys properly configured
- [ ] Webhook signatures verified
- [ ] Rate limiting enabled
- [ ] Fraud detection active
- [ ] Input validation implemented
- [ ] Error handling comprehensive
- [ ] Audit logging enabled
- [ ] SSL/TLS configured

## Support and Maintenance

### Common Issues
1. **Payment Failures**: Check Stripe dashboard for details
2. **Webhook Failures**: Verify endpoint accessibility
3. **Dispute Escalations**: Follow dispute resolution process
4. **Refund Delays**: Check Stripe processing times

### Maintenance Tasks
- Monitor transaction success rates
- Review dispute patterns
- Update fraud detection rules
- Backup transaction data
- Update Stripe integration as needed

## API Rate Limits

### Default Limits
- **Payment Creation**: 10 requests/minute per user
- **Refund Processing**: 5 requests/minute per user
- **Dispute Creation**: 3 requests/hour per user

### Rate Limit Headers
```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 9
X-RateLimit-Reset: 1640995200
```

## Compliance

### PCI DSS
- Stripe handles PCI compliance
- No card data stored on our servers
- Secure token-based payments

### Data Protection
- Transaction data encrypted at rest
- Secure data transmission (HTTPS)
- Regular security audits
- GDPR compliance for EU users

This payment system provides a robust, secure, and user-friendly payment experience for the Vibe Coding Platform, supporting all required transaction types with comprehensive security and dispute resolution capabilities.