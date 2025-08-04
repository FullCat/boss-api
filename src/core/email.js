const nodemailer = require('nodemailer');
const { emailConfig } = require('@/config/config.json');

const emailController = {
  async send(res, email, text) {
    const { address, password, host, port } = emailConfig;
    let transporter = nodemailer.createTransport({
      host,
      port,
      secure: true,
      auth: {
        user: address,
        pass: password,
      },
    });
    const option = {
      from: `"ContentScraping" <${emailConfig.address}>`,
      to: email,
      subject: '答题验证码',
      text: `验证码：${text}\n有效期：5分钟`,
    };
    return await transporter.sendMail(option).catch((e) => {
      console.log(e);
      return e;
    });
  },
};

module.exports = emailController;
