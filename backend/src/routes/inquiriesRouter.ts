import express from 'express';
import fs from 'fs';
import path from 'path';
import { requireAdminAuth } from './authRouter';
import { resolveRootDir } from '../config/env';

export const inquiriesRouter = express.Router();
const INQUIRIES_FILE = path.join(resolveRootDir(), 'inquiries.json');

function getStoredInquiries(): any[] {
  if (fs.existsSync(INQUIRIES_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(INQUIRIES_FILE, 'utf-8'));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function saveInquiries(inquiries: any[]) {
  fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(inquiries, null, 2));
}

function sanitizeStr(val: unknown, maxLen = 300): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

inquiriesRouter.get('/', requireAdminAuth, (req, res) => {
  const inquiries = getStoredInquiries();
  res.json(inquiries);
});

inquiriesRouter.post('/', (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const firstName = sanitizeStr(body.firstName, 100);
    const lastName = sanitizeStr(body.lastName, 100);
    const email = sanitizeStr(body.email, 160);
    const phone = sanitizeStr(body.phone, 40);
    const destination = sanitizeStr(body.destination, 160);
    const tripType = sanitizeStr(body.tripType, 120);
    const message = sanitizeStr(body.message, 2000);
    const refIdInput = sanitizeStr(body.refId, 32);

    if (!firstName && !email && !phone) {
      return res.status(400).json({ error: 'Please provide contact details for your inquiry.' });
    }

    const inquiries = getStoredInquiries();
    const newInquiry = {
      id: Date.now().toString(),
      refId: refIdInput || 'MKT-' + Math.floor(100000 + Math.random() * 900000),
      firstName,
      lastName,
      email,
      phone,
      destination,
      tripType,
      message,
      createdAt: new Date().toISOString(),
      status: 'new',
    };
    inquiries.unshift(newInquiry);
    saveInquiries(inquiries);
    res.json({ success: true, inquiry: newInquiry });
  } catch (e) {
    res.status(500).json({ error: 'Failed to save inquiry.' });
  }
});

inquiriesRouter.patch('/:id/status', requireAdminAuth, (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    const validStatuses = ['new', 'contacted', 'quoted', 'booked'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    const inquiries = getStoredInquiries();
    const index = inquiries.findIndex((item: any) => item.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    inquiries[index] = { ...inquiries[index], status };
    saveInquiries(inquiries);
    res.json({ success: true, inquiry: inquiries[index] });
  } catch (e) {
    res.status(500).json({ error: 'Failed to update inquiry status.' });
  }
});

inquiriesRouter.delete('/:id', requireAdminAuth, (req, res) => {
  try {
    const { id } = req.params;
    let inquiries = getStoredInquiries();
    const before = inquiries.length;
    inquiries = inquiries.filter((item: any) => item.id !== id);
    if (inquiries.length === before) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    saveInquiries(inquiries);
    res.json({ success: true, message: 'Inquiry deleted' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete inquiry.' });
  }
});
