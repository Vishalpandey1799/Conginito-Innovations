
 export const generateOrderEmail = (
  name: string,
  orderId: number,
  items: { name: string; quantity: number; price: number }[],
  total: number
) => {
  const itemsHtml = items
    .map(
      (item) =>
        `<tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.name}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.quantity}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">$${item.price.toFixed(2)}</td>
        </tr>`
    )
    .join("");

  return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8">
      <title>Order Confirmation</title>
      <style>
        body { font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px; }
        .container { max-width: 600px; margin: auto; background-color: #fff; padding: 30px; border-radius: 10px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 8px; border: 1px solid #ddd; text-align: left; }
        h2 { color: #4caf50; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Hi ${name},</h2>
        <p>Thank you for your order. Your order ID is <strong>#${orderId}</strong>.</p>
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
        <p><strong>Total: $${total.toFixed(2)}</strong></p>
        <p>We will notify you once your order is shipped.</p>
      </div>
    </body>
  </html>
  `;
};


interface VerificationEmailParams {
  name: string;
  otpLink: string;
}
 

export const generateOtpEmail = ( emailParams : VerificationEmailParams ) => {

  const { name, otpLink } = emailParams
  return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <title>Verify Your Account</title>
      <style>
        body { font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px; }
        .container { max-width: 600px; margin: auto; background-color: #fff; padding: 30px; border-radius: 10px; text-align: center; }
        .btn { background-color: #4caf50; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Hello ${name},</h2>
        <p>Click the button below to verify your account. This link is valid for 5 minutes only.</p>
        <a href="${otpLink}" class="btn">Verify Account</a>
        <p>If you did not request this, you can safely ignore this email.</p>
      </div>
    </body>
  </html>
  `;
};

