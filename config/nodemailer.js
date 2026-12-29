
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async ({ to, subject, text, html }) => {
  const { data, error } = await resend.emails.send({
    from: "My Portfolio <onboarding@resend.dev>",
    to: [to],
    subject,
    text,
    html,
  });

  if (error) {
    console.error("Resend email failed:", error);
    throw new Error(error.message);
  }

  console.log("Email sent successfully:", data.id);
  return data;
};

module.exports = sendEmail;
