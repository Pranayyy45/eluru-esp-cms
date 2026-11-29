import { COMPLAINT_CATEGORIES } from '../data/eluruData.js';

const URGENCY_WORDS = [
  'urgent',
  'emergency',
  'accident',
  'sparks',
  'sparking',
  'contaminated',
  'flood',
  'overflow',
  'danger',
  'immediately',
  'broken',
  'school',
  'hospital',
  'critical',
  'shock',
];

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or',
  'a', 'an', 'near', 'from', 'with', 'our', 'my', 'this', 'that', 'last', 'days', 'past',
  'very', 'has', 'have', 'been', 'not', 'no', 'please', 'kindly', 'request', 'eluru',
]);

function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

/**
 * AI Feature 1: Rule-based NLP keyword analyzer for complaint auto-classification.
 */
export function analyzeComplaintText(subject = '', description = '') {
  const combined = `${subject} ${description}`.toLowerCase().trim();
  if (!combined) {
    return null;
  }

  let bestMatch = null;
  let highestScore = 0;

  for (const cat of COMPLAINT_CATEGORIES) {
    const matched = [];
    let score = 0;

    for (const kw of cat.keywords) {
      if (combined.includes(kw)) {
        matched.push(kw);
        // Multi-word phrases carry higher confidence weight
        score += kw.includes(' ') ? 3 : 1.5;
      }
    }

    // Bonus if category id itself appears
    if (combined.includes(cat.id.toLowerCase())) {
      score += 2;
    }

    if (score > highestScore) {
      highestScore = score;
      bestMatch = {
        categoryId: cat.id,
        categoryNameEn: cat.nameEn,
        categoryNameTe: cat.nameTe,
        department: cat.department,
        slaDays: cat.slaDays,
        matchedKeywords: Array.from(new Set(matched)).slice(0, 6),
        confidence: Math.min(97, Math.round(58 + score * 8)),
      };
    }
  }

  return bestMatch;
}

/**
 * AI Feature 2: Duplicate complaint detector comparing Mandal, Category & token similarity.
 */
export function findPotentialDuplicates(complaints, mandal, category, subject = '', description = '') {
  if (!mandal || !category) return [];

  const activeSameArea = complaints.filter(
    (c) =>
      c.mandal === mandal &&
      c.category === category &&
      c.status !== 'Resolved' &&
      c.status !== 'Rejected'
  );

  if (activeSameArea.length === 0) return [];

  const inputTokens = new Set(tokenize(`${subject} ${description}`));

  const scored = activeSameArea.map((existing) => {
    const existingTokens = new Set(tokenize(`${existing.subject} ${existing.description}`));
    let overlap = 0;
    inputTokens.forEach((tok) => {
      if (existingTokens.has(tok)) overlap += 1;
    });

    const unionSize = Math.max(1, new Set([...inputTokens, ...existingTokens]).size);
    const jaccard = overlap / unionSize;
    // Even if user hasn't typed much yet, active complaints in same Mandal + Category are flagged
    const similarity = inputTokens.size < 3 ? 65 : Math.min(98, Math.round(45 + jaccard * 140));

    return {
      complaint: existing,
      overlap,
      similarity,
    };
  });

  // Sort by highest overlap / similarity
  return scored
    .sort((a, b) => b.overlap - a.overlap || b.similarity - a.similarity)
    .slice(0, 3);
}

/**
 * AI Feature 3: Extractive 1-sentence complaint summarizer for Admin detail modal.
 */
export function summarizeComplaint(complaint) {
  if (!complaint) return '';

  const text = `${complaint.subject}. ${complaint.description}`.trim();
  const lower = text.toLowerCase();

  const urgencyFound = URGENCY_WORDS.filter((w) => lower.includes(w));
  const priorityTag =
    urgencyFound.length > 0 || complaint.priority === 'High'
      ? 'high-priority'
      : 'routine';

  // Pick the most informative sentence from description
  const sentences = (complaint.description || '')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 18);

  const coreIssue = sentences[0]
    ? sentences[0].replace(/\.$/, '')
    : complaint.subject;

  const trimmedIssue =
    coreIssue.length > 135 ? `${coreIssue.slice(0, 132).trim()}...` : coreIssue;

  const locationPart = complaint.village
    ? `${complaint.village} (${complaint.mandal} Mandal)`
    : `${complaint.mandal} Mandal`;

  return `AI Summary: This ${priorityTag} ${complaint.category.toLowerCase()} grievance from ${locationPart} reports that "${trimmedIssue}", requiring ${complaint.department} attention.`;
}

/**
 * AI Public Help Assistant: Rule-based FAQ & department guidance chatbot.
 */
export function getChatbotResponse(message, language = 'en') {
  const q = (message || '').toLowerCase().trim();
  const isTe = language === 'te';

  if (!q) {
    return isTe
      ? 'నమస్కారం! మీ సమస్య లేదా ప్రశ్నను టైప్ చేయండి.'
      : 'Hello! Please type your civic issue or question and I will guide you.';
  }

  if (q.includes('how') && (q.includes('submit') || q.includes('file') || q.includes('complaint'))) {
    return isTe
      ? 'ఫిర్యాదు నమోదు చేయడానికి: 1) "ఫిర్యాదు చేయండి" పేజీకి వెళ్లండి, 2) మీ మండలం మరియు వివరణ రాయండి, 3) "AI విభాగం సూచన" క్లిక్ చేసి సమర్పించండి. మీకు ELR-2026-XXXX ID వస్తుంది.'
      : 'To file a complaint: Go to "Submit Complaint", fill in your Mandal & issue description, click "AI Suggest Category" for instant department routing, and submit to receive your tracking ID (e.g., ELR-2026-1008).';
  }

  if (q.includes('track') || q.includes('status') || q.includes('id')) {
    return isTe
      ? '"స్థితి చూడండి" (Track Complaint) పేజీలో మీ ఫిర్యాదు ID (ఉదా: ELR-2026-1001) మరియు మొబైల్ నంబర్ (9848012345) నమోదు చేసి పూర్తి టైమ్‌లైన్ చూడవచ్చు.'
      : 'Open "Track Complaint" and enter your Complaint ID (try demo ID ELR-2026-1001 with mobile 9848012345) to see the live step-by-step timeline from Submitted to Resolved.';
  }

  if (q.includes('office') || q.includes('directory') || q.includes('contact') || q.includes('sachivalayam')) {
    return isTe
      ? '"కార్యాలయాల జాబితా" (Office Directory) పేజీలో ఏలూరు, జంగారెడ్డిగూడెం, నూజివీడు, దెందులూరు, పెదవేగి కార్యాలయాలు మరియు సచివాలయాల వివరాలు వెతకవచ్చు.'
      : 'Visit the "Office Directory" page to filter District Collectorate, Revenue, Mandal Offices, Sachivalayams, Hospitals, Police, and Electricity offices by Mandal.';
  }

  if (q.includes('admin') || q.includes('login') || q.includes('demo')) {
    return isTe
      ? '"లాగిన్" పేజీలో "Demo Citizen Login" లేదా "Demo Admin Login" బటన్లతో ఒకే క్లిక్‌లో పరీక్షించవచ్చు.'
      : 'On the "Login / Register" page, use the 1-click "Demo Citizen Login" or "Demo Admin Login" buttons to test citizen tracking or the Admin Dashboard immediately.';
  }

  // Try classifying user's problem into a department!
  const suggestion = analyzeComplaintText(q, q);
  if (suggestion) {
    return isTe
      ? `మీ సమస్య "${suggestion.categoryNameTe}" విభాగానికి చెందుతుంది (${suggestion.department}). అంచనా పరిష్కార సమయం: ${suggestion.slaDays} రోజులు. మీరు "Submit Complaint" ద్వారా నమోదు చేయవచ్చు.`
      : `Based on your message, this belongs to **${suggestion.categoryNameEn}** handled by **${suggestion.department}** (typical SLA: ${suggestion.slaDays} days). Head to "Submit Complaint" and click "AI Suggest Category" to auto-route it!`;
  }

  return isTe
    ? 'నేను ఏలూరు ESP CMS AI సహాయకుడిని. ఫిర్యాదు నమోదు, ట్రాకింగ్, ప్రభుత్వ కార్యాలయాలు లేదా మీ సమస్యకు సరైన విభాగం గురించి అడగండి (ఉదా: "రోడ్డు గుంతలు", "తాగునీరు లీకేజీ", "విద్యుత్ కోత").'
    : 'I am the ESP CMS AI Assistant. Ask me how to file/track a complaint, find Eluru district offices, or describe an issue (e.g., "water leak", "potholes", "power cut", "streetlights") and I will recommend the right department!';
}
