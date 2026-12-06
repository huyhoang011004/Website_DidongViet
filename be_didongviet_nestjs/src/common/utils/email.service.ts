import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

export const OTP_TTL_MINUTES = 5;

/**
 * Dịch vụ gửi email qua Nodemailer (chỉ gửi trực tiếp tới người nhận, không CC admin).
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: Transporter | null;
  private readonly senderAddress: string | undefined;
  private readonly senderName: string;

  constructor(private readonly configService: ConfigService) {
    const user =
      this.configService.get<string>('GMAIL_USER') ||
      this.configService.get<string>('GMAIL_ADMIN');
    const pass =
      this.configService.get<string>('GMAIL_PASS') ||
      this.configService.get<string>('GMAIL_APP_PASSWORD');

    this.senderAddress = user;
    this.senderName = this.configService.get<string>('EMAIL_FROM_NAME')?.trim() || 'Di Động Việt';
    this.transporter =
      user && pass
        ? nodemailer.createTransport({
            service: 'gmail',
            auth: { user, pass },
          })
        : null;
  }

  async sendOTPEmail(
    toEmail: string,
    otpCode: string,
    purpose: 'signup' | 'reset-password' = 'signup',
  ): Promise<void> {
    if (!this.transporter || !this.senderAddress) {
      this.logger.warn(`Email transporter chưa cấu hình; bỏ qua gửi OTP tới ${toEmail}`);
      return;
    }

    const title =
      purpose === 'reset-password'
        ? 'Mã OTP đặt lại mật khẩu - Di Động Việt'
        : 'Mã xác thực tài khoản (OTP) - Di Động Việt';
    const description =
      purpose === 'reset-password'
        ? 'Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản Di Động Việt.'
        : 'Cảm ơn bạn đã đăng ký tài khoản tại hệ thống Di Động Việt.';

    await this.transporter.sendMail({
      from: `"${this.senderName}" <${this.senderAddress}>`,
      to: toEmail,
      subject: title,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #be1e2d; text-align: center;">DI ĐỘNG VIỆT</h2>
          <p>Xin chào,</p>
          <p>${description}</p>
          <p>Mã xác thực (OTP) của bạn là:</p>
          <div style="text-align: center; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #be1e2d; background: #fff5f5; padding: 10px 20px; border: 1px dashed #be1e2d; border-radius: 5px;">
              ${otpCode}
            </span>
          </div>
          <p>Mã này có hiệu lực trong vòng <strong>${OTP_TTL_MINUTES} phút</strong>. Tuyệt đối không chia sẻ mã này cho bất kỳ ai.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #888; text-align: center;">Đây là email tự động, vui lòng không phản hồi.</p>
        </div>
      `,
    });
  }
}
