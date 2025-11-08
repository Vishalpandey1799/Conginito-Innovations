import nodemailer from "nodemailer";
import { generateOrderEmail , generateOtpEmail} from "./email"
import dotnev from "dotenv"
dotnev.config();
// Nodemailer transporter
export const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

interface MailOptions {
  from: string;
  to: string;
  subject: string;
  html: string;
}

// For sending OTP verification email
interface VerificationEmailParams {
  name: string;
  email: string;
  otpLink: string;
}

export const sendVerificationEmail = async ({ name, email, otpLink }: VerificationEmailParams) => {
  const mailOptions: MailOptions = {
    from: process.env.SMTP_USER!,
    to: email,
    subject: "Verify Your Account",
    html: generateOtpEmail({name, otpLink}),
  };

  return transporter.sendMail(mailOptions);
};

// For sending order confirmation email
interface OrderEmailParams {
  name: string;
  email: string;
  orderId: number;
  items: { name: string; quantity: number; price: number }[];
  total: number;
}

export const sendOrderEmail = async ({ name, email, orderId, items, total }: OrderEmailParams) => {
  const mailOptions: MailOptions = {
    from: process.env.SMTP_USER!,
    to: email,
    subject: `Order Confirmation #${orderId}`,
    html: generateOrderEmail(name, orderId, items, total),
  };

  return transporter.sendMail(mailOptions);
};
