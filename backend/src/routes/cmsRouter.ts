import express from 'express';
import fs from 'fs';
import path from 'path';
import {
  DESTINATIONS,
  POPULAR_PACKAGES,
  MARQUEE_ITEMS,
  TESTIMONIALS,
  EXPERIENCE_PILLARS,
  COMPANY_INFO,
  GALLERY_ITEMS,
  HOW_IT_WORKS_STEPS,
  WHY_US_PILLARS,
} from '../../../src/data/travelData';
import { CURATED_PLACES_DATA } from '../../../src/data/curatedPlacesData';
import { commitAndPushCmsData, GitSyncResult } from '../services/gitService';
import { requireAdminAuth } from './authRouter';
import { resolveRootDir } from '../config/env';

export const cmsRouter = express.Router();
export const DATA_FILE = path.join(resolveRootDir(), 'cms-data.json');

const DEFAULT_SECTION_ORDER = [
  'hero',
  'marquee',
  'howItWorks',
  'destinations',
  'experiences',
  'vipPrivileges',
  'packages',
  'gallery',
  'testimonials',
  'whyUs',
  'contact',
];

const DEFAULT_SECTION_VISIBILITY: Record<string, boolean> = {
  hero: true,
  destinations: true,
  marquee: true,
  experiences: true,
  vipPrivileges: true,
  howItWorks: true,
  packages: true,
  gallery: true,
  testimonials: true,
  whyUs: true,
  contact: true,
};

const DEFAULT_CUSTOM_SECTIONS: any[] = [];


export let cmsData: any = {
  heroTitle: 'EXPLORE. DREAM. DISCOVER.',
  heroSubtitle: "Handcrafted luxury holidays, private European chalets, honeymoon cliffside villas, and bespoke journeys tailored for India's discerning travellers.",
  heroBadge: 'My Kind of Travel • Bespoke Journeys',
  heroBgImage: '',
  primaryButton: 'START EXPLORING',
  secondaryButton: 'PLAN TRIP',
  sectionOrder: DEFAULT_SECTION_ORDER,
  sectionVisibility: DEFAULT_SECTION_VISIBILITY,
  destinations: DESTINATIONS,
  packages: POPULAR_PACKAGES,
  places: CURATED_PLACES_DATA,
  marquee: MARQUEE_ITEMS,
  testimonials: TESTIMONIALS,
  experiencePillars: EXPERIENCE_PILLARS,
  gallery: GALLERY_ITEMS,
  customSections: DEFAULT_CUSTOM_SECTIONS,
  companyInfo: COMPANY_INFO,
  howItWorksSteps: HOW_IT_WORKS_STEPS,
  whyUsPillars: WHY_US_PILLARS,
  sectionHeaders: {},
  lastPublishedAt: new Date().toISOString(),
  version: 1,
};

// Load saved CMS data if exists on server launch
if (fs.existsSync(DATA_FILE)) {
  try {
    const rawData = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(rawData);
    cmsData = {
      ...cmsData,
      ...parsed,
      heroTitle: parsed.heroTitle?.trim() || cmsData.heroTitle,
      heroSubtitle: parsed.heroSubtitle?.trim() || cmsData.heroSubtitle,
      heroBadge: parsed.heroBadge?.trim() || cmsData.heroBadge,
      heroBgImage: parsed.heroBgImage !== undefined ? parsed.heroBgImage : (cmsData.heroBgImage || ''),
      primaryButton: parsed.primaryButton?.trim() || 'START EXPLORING',
      secondaryButton: parsed.secondaryButton?.trim() || 'PLAN TRIP',
      sectionOrder: (parsed.sectionOrder || DEFAULT_SECTION_ORDER).filter((k: string) => k !== 'about' && k !== 'vip-perks' && k !== 'dreamToDeparture'),
      sectionVisibility: { ...DEFAULT_SECTION_VISIBILITY, ...(parsed.sectionVisibility || {}) },
      destinations: parsed.destinations || DESTINATIONS,
      packages: parsed.packages || POPULAR_PACKAGES,
      places: parsed.places && parsed.places.length > 0 ? parsed.places : CURATED_PLACES_DATA,
      marquee: parsed.marquee || MARQUEE_ITEMS,
      testimonials: parsed.testimonials || TESTIMONIALS,
      experiencePillars: parsed.experiencePillars || EXPERIENCE_PILLARS,
      gallery: parsed.gallery || GALLERY_ITEMS,
      customSections: (parsed.customSections || DEFAULT_CUSTOM_SECTIONS).filter((s: any) => s.id !== 'vip-perks'),
      companyInfo: { ...COMPANY_INFO, ...(parsed.companyInfo || {}) },
      howItWorksSteps: parsed.howItWorksSteps || HOW_IT_WORKS_STEPS,
      whyUsPillars: parsed.whyUsPillars || WHY_US_PILLARS,
      sectionHeaders: parsed.sectionHeaders || {},
      lastPublishedAt: parsed.lastPublishedAt || new Date().toISOString(),
      version: parsed.version || 1,
    };
  } catch (e) {
    console.error('Error parsing cms-data.json', e);
  }
}

cmsRouter.get('/', (req, res) => {
  res.json(cmsData);
});

cmsRouter.get('/status', (req, res) => {
  res.json({
    version: cmsData.version || 1,
    lastPublishedAt: cmsData.lastPublishedAt || null,
    destinationsCount: (cmsData.destinations || []).length,
    packagesCount: (cmsData.packages || []).length,
    placesCount: (cmsData.places || []).length,
    testimonialsCount: (cmsData.testimonials || []).length,
  });
});

cmsRouter.post('/', requireAdminAuth, async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const newVersion = (cmsData.version || 1) + 1;
    const publishedTimestamp = new Date().toISOString();

    const cleanHeroTitle = typeof body.heroTitle === 'string' && body.heroTitle.trim() ? body.heroTitle.trim() : cmsData.heroTitle || 'EXPLORE. DREAM. DISCOVER.';
    const cleanHeroSubtitle =
      typeof body.heroSubtitle === 'string' && body.heroSubtitle.trim()
        ? body.heroSubtitle.trim()
        : cmsData.heroSubtitle ||
          "Handcrafted luxury holidays, private European chalets, honeymoon cliffside villas, and bespoke journeys tailored for India's discerning travellers.";
    const cleanHeroBadge = typeof body.heroBadge === 'string' && body.heroBadge.trim() ? body.heroBadge.trim() : cmsData.heroBadge || 'My Kind of Travel • Bespoke Journeys';
    const cleanHeroBg = typeof body.heroBgImage === 'string' ? body.heroBgImage : (cmsData.heroBgImage || '');
    const cleanPrimaryBtn = typeof body.primaryButton === 'string' && body.primaryButton.trim() ? body.primaryButton.trim() : cmsData.primaryButton || 'START EXPLORING';
    const cleanSecondaryBtn = typeof body.secondaryButton === 'string' && body.secondaryButton.trim() ? body.secondaryButton.trim() : cmsData.secondaryButton || 'PLAN TRIP';

    const cleanSectionHeaders = { ...(body.sectionHeaders || cmsData.sectionHeaders || {}) };
    cleanSectionHeaders.hero = {
      ...(cleanSectionHeaders.hero || {}),
      title: cleanSectionHeaders.hero?.title?.trim() || cleanHeroTitle,
      subtitle: cleanSectionHeaders.hero?.subtitle?.trim() || cleanHeroSubtitle,
      badge: cleanSectionHeaders.hero?.badge?.trim() || cleanHeroBadge,
      image: cleanSectionHeaders.hero?.image !== undefined ? cleanSectionHeaders.hero.image : cleanHeroBg,
      primaryButton: cleanSectionHeaders.hero?.primaryButton?.trim() || cleanPrimaryBtn,
      secondaryButton: cleanSectionHeaders.hero?.secondaryButton?.trim() || cleanSecondaryBtn,
    };

    cmsData = {
      ...cmsData,
      ...body,
      heroTitle: cleanHeroTitle,
      heroSubtitle: cleanHeroSubtitle,
      heroBadge: cleanHeroBadge,
      heroBgImage: cleanHeroBg,
      primaryButton: cleanPrimaryBtn,
      secondaryButton: cleanSecondaryBtn,
      sectionOrder: Array.isArray(body.sectionOrder) ? body.sectionOrder : cmsData.sectionOrder || DEFAULT_SECTION_ORDER,
      sectionVisibility: body.sectionVisibility || cmsData.sectionVisibility || DEFAULT_SECTION_VISIBILITY,
      customSections: Array.isArray(body.customSections) ? body.customSections : cmsData.customSections || [],
      destinations: Array.isArray(body.destinations) ? body.destinations : cmsData.destinations || [],
      packages: Array.isArray(body.packages) ? body.packages : cmsData.packages || [],
      places: Array.isArray(body.places) ? body.places : cmsData.places || CURATED_PLACES_DATA,
      marquee: Array.isArray(body.marquee) ? body.marquee : cmsData.marquee || MARQUEE_ITEMS,
      testimonials: Array.isArray(body.testimonials) ? body.testimonials : cmsData.testimonials || [],
      experiencePillars: Array.isArray(body.experiencePillars) ? body.experiencePillars : cmsData.experiencePillars || [],
      gallery: Array.isArray(body.gallery) ? body.gallery : cmsData.gallery || GALLERY_ITEMS,
      companyInfo: body.companyInfo || cmsData.companyInfo || COMPANY_INFO,
      howItWorksSteps: Array.isArray(body.howItWorksSteps) ? body.howItWorksSteps : cmsData.howItWorksSteps || HOW_IT_WORKS_STEPS,
      whyUsPillars: Array.isArray(body.whyUsPillars) ? body.whyUsPillars : cmsData.whyUsPillars || WHY_US_PILLARS,
      sectionHeaders: cleanSectionHeaders,
      lastPublishedAt: publishedTimestamp,
      version: newVersion,
    };

    fs.writeFileSync(DATA_FILE, JSON.stringify(cmsData, null, 2));

    // Auto-commit and push to GitHub origin/main
    const gitResult: GitSyncResult = await commitAndPushCmsData(
      `chore(cms): publish live updates v${newVersion} [${publishedTimestamp.substring(0, 19).replace('T', ' ')}]`
    ).catch((err) => ({
      success: false,
      pushed: false,
      commitHash: undefined,
      message: err?.message || 'Git execution error',
    }));

    res.json({
      success: true,
      message: gitResult.pushed
        ? `CMS updated & pushed to GitHub live (${gitResult.commitHash})!`
        : 'CMS updated and synced to server disk!',
      data: cmsData,
      publishedAt: publishedTimestamp,
      version: newVersion,
      git: gitResult,
    });
  } catch (err: any) {
    console.error('Error saving CMS data:', err);
    res.status(500).json({ error: 'Failed to save CMS data to server storage.' });
  }
});

// Dedicated manual endpoint to trigger Git commit & push
cmsRouter.post('/git-push', requireAdminAuth, async (req, res) => {
  try {
    const { message } = req.body || {};
    const result = await commitAndPushCmsData(message);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ success: false, pushed: false, message: err?.message || 'Failed to trigger git push.' });
  }
});

cmsRouter.post('/reset', requireAdminAuth, (req, res) => {
  const { confirmation } = req.body || {};
  if (confirmation !== 'RESET_CONFIRM') {
    return res.status(400).json({ error: 'Confirmation required.' });
  }

  cmsData = {
    heroTitle: 'EXPLORE. DREAM. DISCOVER.',
    heroSubtitle: "Handcrafted luxury holidays, private European chalets, honeymoon cliffside villas, and bespoke journeys tailored for India's discerning travellers.",
    heroBadge: 'My Kind of Travel • Bespoke Journeys',
    heroBgImage: '',
    primaryButton: 'START EXPLORING',
    secondaryButton: 'PLAN TRIP',
    sectionOrder: DEFAULT_SECTION_ORDER,
    sectionVisibility: DEFAULT_SECTION_VISIBILITY,
    destinations: DESTINATIONS,
    packages: POPULAR_PACKAGES,
    places: CURATED_PLACES_DATA,
    marquee: MARQUEE_ITEMS,
    testimonials: TESTIMONIALS,
    experiencePillars: EXPERIENCE_PILLARS,
    gallery: GALLERY_ITEMS,
    customSections: DEFAULT_CUSTOM_SECTIONS,
    companyInfo: COMPANY_INFO,
    howItWorksSteps: HOW_IT_WORKS_STEPS,
    whyUsPillars: WHY_US_PILLARS,
    sectionHeaders: {},
    lastPublishedAt: new Date().toISOString(),
    version: (cmsData.version || 1) + 1,
  };

  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(cmsData, null, 2));
    res.json({ success: true, message: 'CMS reset to defaults.', data: cmsData });
  } catch (e) {
    res.status(500).json({ error: 'Failed to reset CMS data.' });
  }
});
