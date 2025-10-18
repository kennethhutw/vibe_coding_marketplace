import nodemailer from 'nodemailer'

export interface EmailNotificationData {
  title: string
  message: string
  actionUrl?: string
  actionLabel?: string
  type: string
}

export interface EmailTemplate {
  subject: string
  html: string
  text: string
}

export class EmailService {
  private static transporter: nodemailer.Transporter | null = null
  
  /**
   * Initialize email transporter
   */
  private static getTransporter(): nodemailer.Transporter {
    if (this.transporter) {
      return this.transporter
    }
    
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    })
    
    return this.transporter
  }
  
  /**
   * Send notification email
   */
  static async sendNotificationEmail(
    to: string, 
    data: EmailNotificationData
  ): Promise<void> {
    try {
      const template = this.generateNotificationTemplate(data)
      const transporter = this.getTransporter()
      
      await transporter.sendMail({
        from: `"Vibe Coding Platform" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to,
        subject: template.subject,
        text: template.text,
        html: template.html
      })
      
      console.log(`Email notification sent to ${to}`)
    } catch (error) {
      console.error('Failed to send email notification:', error)
      // Don't throw error to prevent notification system from failing
    }
  }
  
  /**
   * Send auction won email
   */
  static async sendAuctionWonEmail(
    to: string,
    auctionTitle: string,
    winningBid: number,
    auctionUrl: string
  ): Promise<void> {
    const template = this.generateAuctionWonTemplate(auctionTitle, winningBid, auctionUrl)
    const transporter = this.getTransporter()
    
    try {
      await transporter.sendMail({
        from: `"Vibe Coding Platform" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to,
        subject: template.subject,
        text: template.text,
        html: template.html
      })
    } catch (error) {
      console.error('Failed to send auction won email:', error)
    }
  }
  
  /**
   * Send auction outbid email
   */
  static async sendAuctionOutbidEmail(
    to: string,
    auctionTitle: string,
    newHighestBid: number,
    auctionUrl: string
  ): Promise<void> {
    const template = this.generateAuctionOutbidTemplate(auctionTitle, newHighestBid, auctionUrl)
    const transporter = this.getTransporter()
    
    try {
      await transporter.sendMail({
        from: `"Vibe Coding Platform" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to,
        subject: template.subject,
        text: template.text,
        html: template.html
      })
    } catch (error) {
      console.error('Failed to send auction outbid email:', error)
    }
  }
  
  /**
   * Send auction ending soon email
   */
  static async sendAuctionEndingSoonEmail(
    to: string,
    auctionTitle: string,
    timeRemaining: string,
    currentBid: number,
    auctionUrl: string
  ): Promise<void> {
    const template = this.generateAuctionEndingSoonTemplate(
      auctionTitle, 
      timeRemaining, 
      currentBid, 
      auctionUrl
    )
    const transporter = this.getTransporter()
    
    try {
      await transporter.sendMail({
        from: `"Vibe Coding Platform" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to,
        subject: template.subject,
        text: template.text,
        html: template.html
      })
    } catch (error) {
      console.error('Failed to send auction ending soon email:', error)
    }
  }
  
  /**
   * Send payment confirmation email
   */
  static async sendPaymentConfirmationEmail(
    to: string,
    amount: number,
    itemTitle: string,
    transactionId: string
  ): Promise<void> {
    const template = this.generatePaymentConfirmationTemplate(
      amount, 
      itemTitle, 
      transactionId
    )
    const transporter = this.getTransporter()
    
    try {
      await transporter.sendMail({
        from: `"Vibe Coding Platform" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to,
        subject: template.subject,
        text: template.text,
        html: template.html
      })
    } catch (error) {
      console.error('Failed to send payment confirmation email:', error)
    }
  }
  
  /**
   * Send welcome email
   */
  static async sendWelcomeEmail(to: string, username: string): Promise<void> {
    const template = this.generateWelcomeTemplate(username)
    const transporter = this.getTransporter()
    
    try {
      await transporter.sendMail({
        from: `"Vibe Coding Platform" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to,
        subject: template.subject,
        text: template.text,
        html: template.html
      })
    } catch (error) {
      console.error('Failed to send welcome email:', error)
    }
  }
  
  /**
   * Generate notification email template
   */
  private static generateNotificationTemplate(data: EmailNotificationData): EmailTemplate {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3003'
    const actionUrl = data.actionUrl ? `${baseUrl}${data.actionUrl}` : null
    
    const subject = `Vibe Coding Platform - ${data.title}`
    
    const text = `
${data.title}

${data.message}

${actionUrl ? `查看詳情: ${actionUrl}` : ''}

---
Vibe Coding Platform
${baseUrl}
    `.trim()
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.title}</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="margin: 0; font-size: 24px;">Vibe Coding Platform</h1>
  </div>
  
  <div style="background: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 10px 10px;">
    <h2 style="color: #333; margin-top: 0;">${data.title}</h2>
    <p style="font-size: 16px; margin-bottom: 20px;">${data.message}</p>
    
    ${actionUrl ? `
    <div style="text-align: center; margin: 30px 0;">
      <a href="${actionUrl}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
        ${data.actionLabel || '查看詳情'}
      </a>
    </div>
    ` : ''}
    
    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
    
    <p style="font-size: 14px; color: #666; text-align: center; margin: 0;">
      這是一封自動發送的郵件，請勿回覆。<br>
      <a href="${baseUrl}" style="color: #667eea;">訪問 Vibe Coding Platform</a>
    </p>
  </div>
</body>
</html>
    `
    
    return { subject, text, html }
  }
  
  /**
   * Generate auction won email template
   */
  private static generateAuctionWonTemplate(
    auctionTitle: string, 
    winningBid: number, 
    auctionUrl: string
  ): EmailTemplate {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3003'
    const fullUrl = `${baseUrl}${auctionUrl}`
    
    const subject = `🎉 恭喜！您贏得了拍賣 - ${auctionTitle}`
    
    const text = `
恭喜！您贏得了拍賣

您以 $${winningBid.toLocaleString()} 的價格成功贏得了「${auctionTitle}」的拍賣！

請點擊以下鏈接完成付款和交接流程：
${fullUrl}

感謝您使用 Vibe Coding Platform！

---
Vibe Coding Platform
${baseUrl}
    `.trim()
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>拍賣獲勝通知</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="margin: 0; font-size: 24px;">🎉 恭喜獲勝！</h1>
  </div>
  
  <div style="background: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 10px 10px;">
    <h2 style="color: #4CAF50; margin-top: 0;">您贏得了拍賣！</h2>
    <p style="font-size: 16px;">您以 <strong style="color: #4CAF50; font-size: 18px;">$${winningBid.toLocaleString()}</strong> 的價格成功贏得了：</p>
    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin: 0; color: #333;">${auctionTitle}</h3>
    </div>
    
    <p>請盡快完成付款和交接流程。</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${fullUrl}" style="background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold; font-size: 16px;">
        完成交易
      </a>
    </div>
    
    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
    
    <p style="font-size: 14px; color: #666; text-align: center; margin: 0;">
      感謝您使用 Vibe Coding Platform！<br>
      <a href="${baseUrl}" style="color: #4CAF50;">訪問平台</a>
    </p>
  </div>
</body>
</html>
    `
    
    return { subject, text, html }
  }
  
  /**
   * Generate auction outbid email template
   */
  private static generateAuctionOutbidTemplate(
    auctionTitle: string, 
    newHighestBid: number, 
    auctionUrl: string
  ): EmailTemplate {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3003'
    const fullUrl = `${baseUrl}${auctionUrl}`
    
    const subject = `⚡ 您被超越了！- ${auctionTitle}`
    
    const text = `
您被超越了！

有人在「${auctionTitle}」拍賣中出價 $${newHighestBid.toLocaleString()}，超越了您的出價。

如果您仍然感興趣，請盡快出價：
${fullUrl}

---
Vibe Coding Platform
${baseUrl}
    `.trim()
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>出價被超越通知</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #FF9800 0%, #F57C00 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="margin: 0; font-size: 24px;">⚡ 您被超越了！</h1>
  </div>
  
  <div style="background: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 10px 10px;">
    <h2 style="color: #FF9800; margin-top: 0;">有新的最高出價</h2>
    <p style="font-size: 16px;">有人在以下拍賣中出價 <strong style="color: #FF9800; font-size: 18px;">$${newHighestBid.toLocaleString()}</strong>，超越了您的出價：</p>
    <div style="background: #fff3e0; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #FF9800;">
      <h3 style="margin: 0; color: #333;">${auctionTitle}</h3>
    </div>
    
    <p>如果您仍然感興趣，請盡快出價以保持領先！</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${fullUrl}" style="background: #FF9800; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold; font-size: 16px;">
        立即出價
      </a>
    </div>
    
    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
    
    <p style="font-size: 14px; color: #666; text-align: center; margin: 0;">
      <a href="${baseUrl}" style="color: #FF9800;">訪問 Vibe Coding Platform</a>
    </p>
  </div>
</body>
</html>
    `
    
    return { subject, text, html }
  }
  
  /**
   * Generate auction ending soon email template
   */
  private static generateAuctionEndingSoonTemplate(
    auctionTitle: string,
    timeRemaining: string,
    currentBid: number,
    auctionUrl: string
  ): EmailTemplate {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3003'
    const fullUrl = `${baseUrl}${auctionUrl}`
    
    const subject = `⏰ 拍賣即將結束 - ${auctionTitle}`
    
    const text = `
拍賣即將結束！

「${auctionTitle}」拍賣將在 ${timeRemaining} 後結束。

當前最高價：$${currentBid.toLocaleString()}

不要錯過最後機會：
${fullUrl}

---
Vibe Coding Platform
${baseUrl}
    `.trim()
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>拍賣即將結束</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="margin: 0; font-size: 24px;">⏰ 拍賣即將結束</h1>
  </div>
  
  <div style="background: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 10px 10px;">
    <h2 style="color: #f44336; margin-top: 0;">最後機會！</h2>
    <div style="background: #ffebee; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f44336;">
      <h3 style="margin: 0 0 10px 0; color: #333;">${auctionTitle}</h3>
      <p style="margin: 0; font-size: 14px; color: #666;">剩餘時間：<strong style="color: #f44336;">${timeRemaining}</strong></p>
      <p style="margin: 5px 0 0 0; font-size: 16px;">當前最高價：<strong style="color: #4CAF50; font-size: 18px;">$${currentBid.toLocaleString()}</strong></p>
    </div>
    
    <p>拍賣即將結束，不要錯過最後的出價機會！</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${fullUrl}" style="background: #f44336; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold; font-size: 16px;">
        立即出價
      </a>
    </div>
    
    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
    
    <p style="font-size: 14px; color: #666; text-align: center; margin: 0;">
      <a href="${baseUrl}" style="color: #f44336;">訪問 Vibe Coding Platform</a>
    </p>
  </div>
</body>
</html>
    `
    
    return { subject, text, html }
  }
  
  /**
   * Generate payment confirmation email template
   */
  private static generatePaymentConfirmationTemplate(
    amount: number,
    itemTitle: string,
    transactionId: string
  ): EmailTemplate {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3003'
    
    const subject = `✅ 付款確認 - ${itemTitle}`
    
    const text = `
付款確認

您的付款已成功處理！

項目：${itemTitle}
金額：$${amount.toLocaleString()}
交易編號：${transactionId}

感謝您的購買！

---
Vibe Coding Platform
${baseUrl}
    `.trim()
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>付款確認</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="margin: 0; font-size: 24px;">✅ 付款確認</h1>
  </div>
  
  <div style="background: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 10px 10px;">
    <h2 style="color: #4CAF50; margin-top: 0;">付款成功！</h2>
    <p style="font-size: 16px;">您的付款已成功處理。</p>
    
    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>項目：</strong></td>
          <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${itemTitle}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>金額：</strong></td>
          <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right; color: #4CAF50; font-size: 18px;"><strong>$${amount.toLocaleString()}</strong></td>
        </tr>
        <tr>
          <td style="padding: 8px 0;"><strong>交易編號：</strong></td>
          <td style="padding: 8px 0; text-align: right; font-family: monospace; font-size: 12px;">${transactionId}</td>
        </tr>
      </table>
    </div>
    
    <p>感謝您的購買！如有任何問題，請聯繫我們的客服團隊。</p>
    
    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
    
    <p style="font-size: 14px; color: #666; text-align: center; margin: 0;">
      <a href="${baseUrl}" style="color: #4CAF50;">訪問 Vibe Coding Platform</a>
    </p>
  </div>
</body>
</html>
    `
    
    return { subject, text, html }
  }
  
  /**
   * Generate welcome email template
   */
  private static generateWelcomeTemplate(username: string): EmailTemplate {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3003'
    
    const subject = `🎉 歡迎加入 Vibe Coding Platform！`
    
    const text = `
歡迎加入 Vibe Coding Platform！

親愛的 ${username}，

歡迎加入 Vibe Coding Platform！我們很高興您成為我們社區的一員。

在這裡，您可以：
• 發現優質的編程應用程式
• 參與拍賣獲得獨特的項目
• 支持您喜愛的創作者
• 展示您自己的作品

立即開始探索：${baseUrl}

如有任何問題，請隨時聯繫我們。

祝您使用愉快！

Vibe Coding Platform 團隊
    `.trim()
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>歡迎加入 Vibe Coding Platform</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="margin: 0; font-size: 28px;">🎉 歡迎加入！</h1>
    <p style="margin: 10px 0 0 0; font-size: 18px; opacity: 0.9;">Vibe Coding Platform</p>
  </div>
  
  <div style="background: white; padding: 40px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 10px 10px;">
    <h2 style="color: #333; margin-top: 0;">親愛的 ${username}，</h2>
    <p style="font-size: 16px; margin-bottom: 20px;">歡迎加入 Vibe Coding Platform！我們很高興您成為我們社區的一員。</p>
    
    <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin: 25px 0;">
      <h3 style="margin: 0 0 15px 0; color: #667eea;">在這裡，您可以：</h3>
      <ul style="margin: 0; padding-left: 20px;">
        <li style="margin-bottom: 8px;">🔍 發現優質的編程應用程式</li>
        <li style="margin-bottom: 8px;">🎯 參與拍賣獲得獨特的項目</li>
        <li style="margin-bottom: 8px;">💝 支持您喜愛的創作者</li>
        <li style="margin-bottom: 8px;">🚀 展示您自己的作品</li>
      </ul>
    </div>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${baseUrl}" style="background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold; font-size: 16px;">
        立即開始探索
      </a>
    </div>
    
    <p style="font-size: 16px;">如有任何問題，請隨時聯繫我們。</p>
    <p style="font-size: 16px; margin-bottom: 30px;">祝您使用愉快！</p>
    
    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
    
    <p style="font-size: 14px; color: #666; text-align: center; margin: 0;">
      Vibe Coding Platform 團隊<br>
      <a href="${baseUrl}" style="color: #667eea;">訪問平台</a>
    </p>
  </div>
</body>
</html>
    `
    
    return { subject, text, html }
  }
}