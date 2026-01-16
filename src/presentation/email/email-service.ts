
import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string | string[];
  subject: string;
  htmlBody: string;
  attachments?: Attachment[];
}

export interface Attachment {
  filename: string;
  path: string;
}

export class EmailService {

  private readonly transporter;

  constructor(
    private readonly mailerService: string,
    private readonly mailerEmail: string,
    private readonly mailerSecretKey: string,
  ) {
    
    this.transporter = nodemailer.createTransport({
      service: this.mailerService,
      auth: {
        user: this.mailerEmail,
        pass: this.mailerSecretKey,
      },
    });
  }

  public async sendEmail(options: EmailOptions): Promise<void> {

    try {

      const sentInfo = await this.transporter.sendMail({
        to: options.to,
        subject: options.subject,
        html: options.htmlBody,
        attachments: options.attachments || [],
      });

    } catch (error) {
      throw error;
    }
  }

}