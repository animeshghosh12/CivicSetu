import express from 'express';
import nodemailer from 'nodemailer';
import Issue from '../models/Issue.js';
import upload from '../config/cloudinaryConfig.js';
import { dispatchMobileSMS } from '../services/smsService.js';

const router = express.Router();

const sendSystemEmail = async (targetEmail, subjectText, issue, type = 'update') => {
  if (!targetEmail || !targetEmail.trim().includes('@')) return;

  let htmlBody = '';
  if (type === 'lodged') {
    htmlBody = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
        <p>Hello,</p>
        <p>Your civic complaint has been successfully registered on CivicSetu.</p>
        <p>📋 <strong>Report Tracking ID:</strong> ${issue.reportId}<br>
           📝 <strong>Subject:</strong> ${issue.title}<br>
           🏙️ <strong>Category:</strong> ${issue.category}</p>
        <p>You can track your issue's progress directly from our home page using your Report ID.</p>
        <p>Regards,<br><strong>CivicSetu Administration Team</strong></p>
      </div>`;
  } else if (type === 'rejected') {
    htmlBody = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
        <p>Hello,</p>
        <p>Your complaint (${issue.reportId}) has been rejected.</p>
        <p><strong>Reason:</strong> ${issue.resolutionText || 'Invalid information provided.'}</p>
        <p>Regards,<br><strong>CivicSetu Administration Team</strong></p>
      </div>`;
  } else {
    htmlBody = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
        <p>Hello,</p>
        <p>The status of your complaint (${issue.reportId}) has been updated.</p>
        <p><strong>Status:</strong> ${issue.status}<br>
           <strong>Department:</strong> ${issue.category}</p>
        <p>${issue.status === 'Resolved' ? `<strong>Department Notes:</strong> ${issue.resolutionText}` : 'Our teams are actively working on your request.'}</p>
        <p>Regards,<br><strong>CivicSetu Administration Team</strong></p>
      </div>`;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.SYSTEM_EMAIL_USER, pass: process.env.SYSTEM_EMAIL_PASS },
    });
    await transporter.sendMail({
      from: `"CivicSetu Operations" <${process.env.SYSTEM_EMAIL_USER}>`,
      to: targetEmail.trim(),
      subject: subjectText,
      html: htmlBody
    });
    console.log(`✅ Email sent to ${targetEmail}`);
  } catch (error) { 
    console.error("❌ Email Error:", error.message); 
  }
};

// 1. POST: Report
router.post('/report', upload.single('image'), async (req, res) => {
  try {
    // FIXED: Now we destructure contactPhone from the incoming request body
    const { title, category, description, citizenUser, alternateEmail, contactPhone, lat, lng } = req.body;
    const reportId = `SETU-${Math.floor(100000 + Math.random() * 900000)}`;
    
    let imageUrl = '';
    if (req.file && req.file.path) {
      imageUrl = req.file.path;
    }

    const location = {
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null
    };

    const newIssue = await new Issue({ 
      title, category, description, citizenUser, alternateEmail, contactPhone, location, imageUrl, reportId 
    }).save();

    // FIXED: Use the contactPhone from the profile, fallback to citizenUser if no profile phone is set
    const targetPhone = contactPhone || citizenUser;

    sendSystemEmail(citizenUser, `Grievance Lodged: ${reportId}`, newIssue, 'lodged');
    sendSystemEmail(alternateEmail, `Grievance Lodged: ${reportId}`, newIssue, 'lodged');
    dispatchMobileSMS(targetPhone, reportId.replace('SETU-', ''), "Grievance Lodged.").catch(e => console.error("SMS Error:", e));
    
    res.status(201).json({ success: true, data: newIssue });
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  }
});

// 2. PATCH: Resolve/Reject
router.patch('/resolve-issue/:id', upload.single('resolutionImage'), async (req, res) => {
  try {
    const { status, resolutionText } = req.body;
    let updateData = { status, resolutionText, updatedAt: Date.now() };
    
    if (req.file && req.file.path) {
      updateData.resolutionImageUrl = req.file.path;
    }

    const updatedDoc = await Issue.findByIdAndUpdate(req.params.id, updateData, { new: true });
    
    if (updatedDoc) {
      const type = status === 'Rejected' ? 'rejected' : 'update';
      const targetPhone = updatedDoc.contactPhone || updatedDoc.citizenUser; // FIXED

      sendSystemEmail(updatedDoc.citizenUser, `Grievance Status Update [${status}] - ${updatedDoc.reportId}`, updatedDoc, type);
      sendSystemEmail(updatedDoc.alternateEmail, `Grievance Status Update [${status}] - ${updatedDoc.reportId}`, updatedDoc, type);
      dispatchMobileSMS(targetPhone, updatedDoc.reportId.replace('SETU-', ''), `${status}.`).catch(e => console.error("SMS Error:", e));
    }
    
    res.status(200).json({ success: true, data: updatedDoc });
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  }
});

// 3. PATCH: Status Update
router.patch('/update-status/:id', async (req, res) => {
  try {
    const updatedDoc = await Issue.findByIdAndUpdate(req.params.id, { status: req.body.status, updatedAt: Date.now() }, { new: true });
    
    if (updatedDoc) {
      const targetPhone = updatedDoc.contactPhone || updatedDoc.citizenUser; // FIXED

      sendSystemEmail(updatedDoc.citizenUser, `Grievance Status Update [${updatedDoc.status}] - ${updatedDoc.reportId}`, updatedDoc, 'update');
      sendSystemEmail(updatedDoc.alternateEmail, `Grievance Status Update [${updatedDoc.status}] - ${updatedDoc.reportId}`, updatedDoc, 'update');
      dispatchMobileSMS(targetPhone, updatedDoc.reportId.replace('SETU-', ''), `${updatedDoc.status}.`).catch(e => console.error("SMS Error:", e));
    }
    
    res.status(200).json({ success: true, data: updatedDoc });
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  }
});

router.get('/track/:reportId', async (req, res) => {
  const match = await Issue.findOne({ reportId: req.params.reportId.trim().toUpperCase() });
  match ? res.status(200).json({ success: true, data: match }) : res.status(404).json({ message: "Not found." });
});

router.get('/my-reports/:citizenUser', async (req, res) => {
  const reports = await Issue.find({ citizenUser: req.params.citizenUser }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: reports });
});

router.get('/all', async (req, res) => {
  const issues = await Issue.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: issues });
});

export default router;