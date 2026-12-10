import express from 'express';
import fs from 'fs';
import path from 'path';
import { cmsData, DATA_FILE } from './cmsRouter';
import { requireAdminAuth } from './authRouter';
import { resolveRootDir } from '../config/env';

export const uploadRouter = express.Router();

const MAX_VIDEO_BYTES = 95 * 1024 * 1024;

uploadRouter.post('/upload-video', requireAdminAuth, (req, res) => {
  try {
    const publicDir = path.join(resolveRootDir(), 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
    const videoPath = path.join(publicDir, 'hero-video.mp4');

    if (Buffer.isBuffer(req.body) && req.body.length > 0) {
      if (req.body.length > MAX_VIDEO_BYTES) {
        return res.status(413).json({ error: 'Video payload exceeds 95MB limit.' });
      }
      fs.writeFileSync(videoPath, req.body);
    } else if (req.body && typeof req.body.dataUrl === 'string') {
      const match = req.body.dataUrl.match(/^data:video\/(mp4|webm|quicktime);base64,(.+)$/);
      if (!match) {
        return res.status(400).json({ error: 'Unsupported video data URL format.' });
      }
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > MAX_VIDEO_BYTES) {
        return res.status(400).json({ error: 'Invalid or oversized video payload.' });
      }
      fs.writeFileSync(videoPath, buffer);
    } else {
      return res.status(400).json({ error: 'No valid video payload received.' });
    }

    const videoUrl = `/hero-video.mp4?t=${Date.now()}`;
    cmsData.heroBgImage = videoUrl;
    if (cmsData.sectionHeaders?.hero) {
      cmsData.sectionHeaders.hero.image = videoUrl;
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(cmsData, null, 2));

    res.json({ success: true, videoUrl });
  } catch (err: any) {
    console.error('Failed to save uploaded video:', err);
    res.status(500).json({ error: 'Failed to save video file.' });
  }
});
