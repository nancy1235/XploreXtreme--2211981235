import { Injectable, Logger } from '@nestjs/common';
import { ContactDto } from './dto/contact.dto';
import * as nodemailer from 'nodemailer';

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    // Use Ethereal Email for testing (free, no setup required)
    // Or use Mailtrap: https://mailtrap.io/
    // Or configure your own SMTP server
    const isProduction = process.env.NODE_ENV === 'production';

    if (isProduction) {
      // Production: Use real email service (Gmail, SendGrid, etc.)
      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });
      this.logger.log('Using production Gmail SMTP');
    } else {
      // Development: Use Ethereal for testing
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.ethereal.email',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true' || false, // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER || 'test@ethereal.email',
          pass: process.env.SMTP_PASSWORD || 'test-password',
        },
      });
      this.logger.log(`Using testing SMTP: ${process.env.SMTP_HOST || 'smtp.ethereal.email'}`);
    }
  }

  async sendContactEmail(contactDto: ContactDto): Promise<{ success: boolean; message: string }> {
    const { name, email, subject, message } = contactDto;

    const recipientEmail = process.env.CONTACT_EMAIL_TO || 'admin@xplorextreme.com';
    const senderEmail = process.env.EMAIL_USER || 'noreply@xplorextreme.com';

    const mailOptions = {
      from: senderEmail,
      to: recipientEmail,
      subject: `Contact Form: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
          <h2 style="color: #28a745;">New Contact Form Submission</h2>
          <hr style="border: 1px solid #e0e0e0;">
          
          <p><strong>From:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          
          <div style="margin-top: 20px; padding: 15px; background-color: #f8f9fa; border-left: 4px solid #28a745;">
            <p><strong>Message:</strong></p>
            <p style="white-space: pre-wrap;">${message}</p>
          </div>
          
          <hr style="border: 1px solid #e0e0e0; margin-top: 20px;">
          <p style="color: #666; font-size: 12px;">This email was sent from XploreXtreme contact form</p>
        </div>
      `,
      replyTo: email,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Contact email sent successfully from ${email}`);
      
      // Log Ethereal preview URL for testing
      if (process.env.NODE_ENV !== 'production') {
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
          this.logger.log(`📧 Preview email: ${previewUrl}`);
        }
      }
      
      return { success: true, message: 'Message sent successfully!' };
    } catch (error) {
      this.logger.error(`Failed to send contact email: ${error.message}`);
      // Fallback: Log to console/database if email fails
      this.logger.log(`Contact form submission: ${JSON.stringify(contactDto)}`);
      return { success: false, message: 'Failed to send message. Please try again later.' };
    }
  }
}
