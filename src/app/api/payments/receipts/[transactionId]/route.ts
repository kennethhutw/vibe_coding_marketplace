import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Transaction from '@/models/Transaction'
import { connectDB } from '@/lib/db'
import { formatAmount } from '@/lib/stripe'

interface RouteParams {
  params: {
    transactionId: string
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await connectDB()

    const transaction = await Transaction.findById(params.transactionId)
      .populate('user', 'username email displayName')
      .populate({
        path: 'relatedEntity.id',
        select: 'title description creator',
        populate: { path: 'creator', select: 'username displayName email' }
      })

    if (!transaction) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      )
    }

    // Check authorization
    const isOwner = transaction.user._id.toString() === session.user.id
    const isAdmin = session.user.role === 'admin'
    
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to view this receipt' },
        { status: 403 }
      )
    }

    // Generate receipt data
    const receiptData = generateReceiptData(transaction)

    // Check if HTML receipt is requested
    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format')

    if (format === 'html') {
      const htmlReceipt = generateHTMLReceipt(receiptData)
      return new NextResponse(htmlReceipt, {
        headers: {
          'Content-Type': 'text/html',
        },
      })
    }

    // Return JSON receipt data
    return NextResponse.json({
      success: true,
      data: { receipt: receiptData }
    })

  } catch (error) {
    console.error('Get receipt error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate receipt' },
      { status: 500 }
    )
  }
}

function generateReceiptData(transaction: any) {
  const isRefund = transaction.amount < 0
  const absoluteAmount = Math.abs(transaction.amount)

  return {
    // Receipt header
    receiptNumber: transaction.invoiceNumber,
    issueDate: transaction.completedAt || transaction.createdAt,
    transactionId: transaction._id,
    
    // Company info
    company: {
      name: 'Vibe Coding Platform',
      address: '123 Tech Street, Silicon Valley, CA 94000',
      email: 'support@vibecoding.com',
      website: 'https://vibecoding.com'
    },

    // Customer info
    customer: {
      name: transaction.user.displayName || transaction.user.username,
      email: transaction.user.email,
      id: transaction.user._id
    },

    // Transaction details
    transaction: {
      type: transaction.type,
      description: transaction.description,
      status: transaction.status,
      isRefund,
      
      // Related item
      item: {
        name: transaction.relatedEntity.id?.title || 'Unknown Item',
        description: transaction.relatedEntity.id?.description,
        creator: transaction.relatedEntity.id?.creator?.displayName || 
                transaction.relatedEntity.id?.creator?.username
      },

      // Payment details
      payment: {
        method: transaction.paymentMethod.type,
        last4: transaction.paymentMethod.last4,
        brand: transaction.paymentMethod.brand,
        country: transaction.paymentMethod.country
      },

      // Amounts
      amounts: {
        subtotal: absoluteAmount,
        platformFee: transaction.fees.platform,
        paymentFee: transaction.fees.payment,
        totalFees: transaction.fees.total,
        total: absoluteAmount,
        currency: transaction.currency,
        
        // Formatted amounts
        formattedSubtotal: formatAmount(absoluteAmount, transaction.currency),
        formattedPlatformFee: formatAmount(transaction.fees.platform, transaction.currency),
        formattedPaymentFee: formatAmount(transaction.fees.payment, transaction.currency),
        formattedTotalFees: formatAmount(transaction.fees.total, transaction.currency),
        formattedTotal: formatAmount(absoluteAmount, transaction.currency)
      }
    },

    // Escrow info (if applicable)
    escrow: transaction.escrowStatus ? {
      status: transaction.escrowStatus,
      releaseDate: transaction.escrowReleaseDate,
      holdPeriod: '7 days'
    } : null,

    // Timestamps
    timestamps: {
      created: transaction.createdAt,
      processed: transaction.processedAt,
      completed: transaction.completedAt,
      refunded: transaction.refundedAt
    },

    // Additional info
    metadata: {
      stripePaymentIntentId: transaction.stripePaymentIntentId,
      stripeChargeId: transaction.stripeChargeId,
      stripeRefundId: transaction.stripeRefundId
    }
  }
}

function generateHTMLReceipt(receiptData: any): string {
  const { receipt } = { receipt: receiptData }
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Receipt - ${receipt.receiptNumber}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
        }
        .receipt {
            background: white;
            padding: 40px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #e5e5e5;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .company-name {
            font-size: 28px;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 10px;
        }
        .receipt-title {
            font-size: 24px;
            color: #666;
            margin-bottom: 10px;
        }
        .receipt-number {
            font-size: 18px;
            color: #888;
        }
        .info-section {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
        }
        .info-block h3 {
            margin-top: 0;
            color: #2563eb;
            font-size: 16px;
        }
        .info-block p {
            margin: 5px 0;
            font-size: 14px;
        }
        .transaction-details {
            margin-bottom: 30px;
        }
        .transaction-details h3 {
            color: #2563eb;
            border-bottom: 1px solid #e5e5e5;
            padding-bottom: 10px;
        }
        .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #f0f0f0;
        }
        .detail-row:last-child {
            border-bottom: none;
        }
        .detail-label {
            font-weight: 500;
        }
        .amount-summary {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 6px;
            margin-top: 20px;
        }
        .total-row {
            font-size: 18px;
            font-weight: bold;
            color: #2563eb;
            border-top: 2px solid #e5e5e5;
            padding-top: 10px;
            margin-top: 10px;
        }
        .status-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .status-completed {
            background-color: #dcfce7;
            color: #166534;
        }
        .status-refunded {
            background-color: #fef3c7;
            color: #92400e;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e5e5;
            color: #666;
            font-size: 12px;
        }
        @media print {
            body { background-color: white; }
            .receipt { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="receipt">
        <div class="header">
            <div class="company-name">${receipt.company.name}</div>
            <div class="receipt-title">${receipt.transaction.isRefund ? 'Refund Receipt' : 'Payment Receipt'}</div>
            <div class="receipt-number">#${receipt.receiptNumber}</div>
        </div>

        <div class="info-section">
            <div class="info-block">
                <h3>From</h3>
                <p><strong>${receipt.company.name}</strong></p>
                <p>${receipt.company.address}</p>
                <p>${receipt.company.email}</p>
                <p>${receipt.company.website}</p>
            </div>
            <div class="info-block">
                <h3>To</h3>
                <p><strong>${receipt.customer.name}</strong></p>
                <p>${receipt.customer.email}</p>
                <p>Customer ID: ${receipt.customer.id}</p>
            </div>
            <div class="info-block">
                <h3>Receipt Details</h3>
                <p><strong>Date:</strong> ${new Date(receipt.issueDate).toLocaleDateString()}</p>
                <p><strong>Status:</strong> 
                    <span class="status-badge status-${receipt.transaction.status}">
                        ${receipt.transaction.status}
                    </span>
                </p>
                <p><strong>Transaction ID:</strong> ${receipt.transactionId}</p>
            </div>
        </div>

        <div class="transaction-details">
            <h3>Transaction Details</h3>
            <div class="detail-row">
                <span class="detail-label">Type:</span>
                <span>${receipt.transaction.type.replace('_', ' ').toUpperCase()}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Description:</span>
                <span>${receipt.transaction.description}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Item:</span>
                <span>${receipt.transaction.item.name}</span>
            </div>
            ${receipt.transaction.item.creator ? `
            <div class="detail-row">
                <span class="detail-label">Creator:</span>
                <span>${receipt.transaction.item.creator}</span>
            </div>
            ` : ''}
            <div class="detail-row">
                <span class="detail-label">Payment Method:</span>
                <span>${receipt.transaction.payment.brand?.toUpperCase() || 'Card'} ending in ${receipt.transaction.payment.last4}</span>
            </div>
        </div>

        <div class="amount-summary">
            <div class="detail-row">
                <span class="detail-label">Subtotal:</span>
                <span>${receipt.transaction.amounts.formattedSubtotal}</span>
            </div>
            ${receipt.transaction.amounts.platformFee > 0 ? `
            <div class="detail-row">
                <span class="detail-label">Platform Fee:</span>
                <span>${receipt.transaction.amounts.formattedPlatformFee}</span>
            </div>
            ` : ''}
            ${receipt.transaction.amounts.paymentFee > 0 ? `
            <div class="detail-row">
                <span class="detail-label">Payment Processing Fee:</span>
                <span>${receipt.transaction.amounts.formattedPaymentFee}</span>
            </div>
            ` : ''}
            <div class="detail-row total-row">
                <span class="detail-label">Total ${receipt.transaction.isRefund ? 'Refunded' : 'Paid'}:</span>
                <span>${receipt.transaction.amounts.formattedTotal}</span>
            </div>
        </div>

        ${receipt.escrow ? `
        <div class="transaction-details">
            <h3>Escrow Information</h3>
            <div class="detail-row">
                <span class="detail-label">Escrow Status:</span>
                <span>${receipt.escrow.status.toUpperCase()}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Hold Period:</span>
                <span>${receipt.escrow.holdPeriod}</span>
            </div>
            ${receipt.escrow.releaseDate ? `
            <div class="detail-row">
                <span class="detail-label">Release Date:</span>
                <span>${new Date(receipt.escrow.releaseDate).toLocaleDateString()}</span>
            </div>
            ` : ''}
        </div>
        ` : ''}

        <div class="footer">
            <p>Thank you for using ${receipt.company.name}!</p>
            <p>If you have any questions about this receipt, please contact us at ${receipt.company.email}</p>
            <p>Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
        </div>
    </div>
</body>
</html>
  `.trim()
}