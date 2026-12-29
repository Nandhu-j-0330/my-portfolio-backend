
const express = require("express");
const router = express.Router();
const Contact = require("../models/Contact");
const sendEmail = require("../config/nodemailer");

router.post("/", async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      message: "All fields are required.",
    });
  }

  try {
    // Save contact to MongoDB
    const newContact = await Contact.create({
      name,
      email,
      message,
    });

    console.log("✅ Contact saved to MongoDB");

    let notificationEmailSent = false;
    let confirmationEmailSent = false;

    // Send notification email to portfolio owner
    try {
      await sendEmail({
        to: process.env.EMAIL_USER,
        subject: `New Inquiry from ${name}`,
        text: `You received a new inquiry from ${name} (${email}):\n\n${message}`,
        html: `
          <h3>New Inquiry</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong> ${message}</p>
        `,
      });

      notificationEmailSent = true;
    } catch (error) {
      console.error("❌ Notification email failed:", error);
    }

    // Send confirmation email to visitor
    try {
      await sendEmail({
        to: email,
        subject: "Thank you for contacting My Portfolio",
        text: `Hi ${name},\n\nThanks for reaching out! I'll get back to you soon.\n\n- My Portfolio`,
      });

      confirmationEmailSent = true;
    } catch (error) {
      console.error("❌ Confirmation email failed:", error);
    }

    return res.status(201).json({
      message: "Contact saved successfully.",
      data: newContact,
      emailStatus: {
        notificationEmailSent,
        confirmationEmailSent,
      },
    });

  } catch (error) {
    console.error("❌ Contact API error:", error);

    return res.status(500).json({
      message: "Error saving inquiry.",
    });
  }
});

module.exports = router;
