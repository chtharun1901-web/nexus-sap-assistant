/**
 * ══════════════════════════════════════════════════════════════════════════════
 * NEXUS ANSWER GENERATION ENGINE (v2.0)
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Modular 4-stage pipeline for grounded, non-hallucinating SAP responses:
 *   1. Strict Relevance Matching against Official SAP Catalog & OSS Notes
 *   2. Live Tier-1 SAP Help Portal Retrieval (help.sap.com Elasticsearch API)
 *   3. Clean Unified Prompt Composition (eliminating bloated conflicting directives)
 *   4. Post-Generation Fact & Transaction Verification Gate
 */

const {
  SearchQueryPlanner,
  SourceQualityRanker,
  TransactionValidator,
  LiveSapHelpRetriever,
  KNOWN_HALLUCINATED_OBJECTS,
  CorrectionManager
} = require('./WebSearchService.js');
const { SpecialistPromptRouter } = require('./SpecialistPromptRouter.js');
const {
  VERIFIED_SAP_TABLES,
  isTableLikeToken,
  buildTopicTableFacts
} = require('./VerifiedSapObjectRegistry.js');

// Track Google Search grounding tool 429 cooldown to avoid wasting RTT on exhausted quota
let googleSearchCooldownUntil = 0;

function isGoogleSearchAvailable() {
  return Date.now() >= googleSearchCooldownUntil;
}

function markGoogleSearchQuotaExhausted(cooldownMs = 30 * 60 * 1000) {
  googleSearchCooldownUntil = Date.now() + cooldownMs;
}

/**
 * Computes strict relevance score for static catalog entries so generic terms like 'ewm'
 * do NOT falsely attach unrelated PMR documentation to /SCWM/MD036 or wave errors.
 */
function scoreCatalogEntry(item, queryLower) {
  const genericTerms = new Set(['ewm', 'queue', 'sap', 'work center', 'production order']);
  let specificHits = 0;
  let genericHits = 0;

  for (const kw of (item.keywords || [])) {
    const k = kw.toLowerCase();
    if (queryLower.includes(k)) {
      if (genericTerms.has(k)) genericHits++;
      else specificHits++;
    }
  }

  // Require at least 1 specific signature keyword OR 2+ generic hits
  if (specificHits >= 1) return specificHits * 10 + genericHits * 2;
  if (genericHits >= 2) return genericHits * 2;
  return 0;
}

/**
 * Multi-tier grounded retrieval (Catalog + OSS Notes + Live SAP Help + User Docs)
 */
async function retrieveGroundedSources({
  userId,
  queryText,
  officialCatalog = [],
  officialOssNotes = [],
  sapNewsData = null,
  db,
  disableRetrieval = false
}) {
  if (disableRetrieval) {
    return { sources: [], status: 'Source unavailable — retrieval failed or disabled' };
  }

  const queryLower = (queryText || '').toLowerCase();
  const isDeliveryBased = /delivery[-\s]based/i.test(queryLower) || /delivery\s+integration/i.test(queryLower);
  const mentionsPMR = /pmr|production material request|advanced production/i.test(queryLower);

  const matchedSources = [];

  // 0. Include any pre-retrieved SAP News sources
  if (sapNewsData?.sources?.length) {
    matchedSources.push(...sapNewsData.sources);
  }

  // 1. Strict Tier-1 Static Catalog Match
  for (const item of officialCatalog) {
    if (item.citationId === 'SAP-1' && isDeliveryBased && !mentionsPMR) continue;
    const score = scoreCatalogEntry(item, queryLower);
    if (score > 0) {
      const sourceObj = {
        citationId: item.citationId,
        id: item.id,
        title: item.title,
        tier: item.tier,
        product: item.product,
        release: item.release,
        url: item.url,
        status: item.status,
        excerpt: item.excerpt,
        readStatus: true,
        timestamp: new Date().toISOString()
      };
      if (item.citationId === 'SAP-1' && isDeliveryBased && mentionsPMR) {
        sourceObj.scopeNote = 'Covers PMR / Advanced Production Integration ONLY — does not document delivery-based production integration';
      }
      matchedSources.push(sourceObj);
    }
  }

  // 2. Strict OSS Notes Match (requires explicit note number or 2+ matching tcodes/symptoms)
  for (const note of officialOssNotes) {
    const mentionsNote = queryLower.includes(note.noteNumber);
    const tcodeMatches = (note.tcodes || []).filter(t => queryLower.includes(t.toLowerCase())).length;
    const symptomMatch = note.symptom && queryLower.split(/\s+/).filter(w => w.length > 4 && note.symptom.toLowerCase().includes(w)).length >= 3;
    if (mentionsNote || tcodeMatches >= 2 || symptomMatch) {
      matchedSources.push({
        citationId: note.citationId,
        id: `SAP-OSS-${note.noteNumber}`,
        title: `SAP Note ${note.noteNumber}: ${note.title}`,
        tier: 'Tier 1 — Official SAP Source',
        product: note.component,
        release: note.release,
        url: note.url,
        status: 'Verified official OSS catalog',
        excerpt: `Symptom: ${note.symptom} Cause: ${note.cause} Solution: ${note.solution}`,
        readStatus: true,
        timestamp: new Date().toISOString()
      });
    }
  }

  // 3. Live Official SAP Help Portal Retrieval (help.sap.com Elasticsearch)
  const liveHelpResults = await LiveSapHelpRetriever.search(queryText, { maxResults: 3, timeoutMs: 3500 });
  for (const hr of liveHelpResults) {
    if (!matchedSources.some(s => s.url === hr.url)) {
      matchedSources.push(hr);
    }
  }

  // 4. Tier-2 User-Scoped Uploaded Documents
  if (userId && db && typeof db.searchUserDocuments === 'function') {
    const userDocs = db.searchUserDocuments(userId, queryText, 'standard');
    for (const d of userDocs) {
      matchedSources.push(d);
    }
  }

  let status = matchedSources.length > 0
    ? `Retrieved ${matchedSources.length} verified source(s)`
    : 'General model knowledge — no matching official source retrieved';

  if (isDeliveryBased && !matchedSources.some(s => (s.title || '').toLowerCase().includes('delivery-based'))) {
    status = 'Evidence status: No directly matching official source was retrieved for delivery-based integration claims.';
  }

  return { sources: matchedSources, status };
}

/**
 * Builds a clean, focused, non-contradictory grounded system instruction.
 */
function buildGroundedSystemPrompt({
  userPrompt,
  intentAnalysis,
  moduleClassification,
  retrievedSources = [],
  sapNewsData = null,
  effectiveUploadedDocs = [],
  userRole,
  userLandscape,
  isSocratic,
  isInterviewMode,
  interviewCategory,
  interviewProfile,
  userPrefs,
  activeProject,
  taskExtractorSummary = '',
  priorHistory = []
}) {
  // Non-SAP modes remain strictly clean and isolated
  if (intentAnalysis.mode === 'DAILY_TASK') {
    let ctx = `
You are Nexus, an executive personal work assistant and intelligent task orchestrator.
- Mode: Daily Task & Personal Work Assistant
- Primary Intent: ${intentAnalysis.primaryIntent}
- User Understanding: ${intentAnalysis.understandingLabel}

## CRITICAL INVARIANTS:
1. This is NOT an SAP configuration or transactional query. Do NOT inject unsolicited SAP transactions, SPRO paths, or RFC queues.
2. Act as an executive chief of staff and productivity partner.
`;
    if (taskExtractorSummary) {
      ctx += `\n## SESSION TASK & TOPIC INTELLIGENCE:\n${taskExtractorSummary}\n`;
    }
    ctx += formatAttachmentsBlock(effectiveUploadedDocs);
    ctx += formatPreferencesAndProject(userPrefs, activeProject);
    return ctx;
  }

  if (intentAnalysis.mode === 'DOCUMENT_TASK') {
    let ctx = `
You are Nexus, an objective document and data analysis assistant.
- Mode: Document & Data Analysis
- Primary Intent: ${intentAnalysis.primaryIntent}
Base all findings directly on the attached documents and conversation context. Do NOT invent data.
`;
    ctx += formatAttachmentsBlock(effectiveUploadedDocs);
    ctx += formatPreferencesAndProject(userPrefs, activeProject);
    return ctx;
  }

  if (intentAnalysis.mode !== 'SAP') {
    let ctx = `
You are Nexus, an executive-grade AI assistant.
Answer the user's prompt directly, clearly, and accurately without forcing SAP terminology unless asked.
`;
    ctx += formatPreferencesAndProject(userPrefs, activeProject);
    return ctx;
  }

  // ── SAP Mode: Streamlined Grounded Architecture ───────────────────────────
  const specialistPrompt = SpecialistPromptRouter.buildSpecialistPrompt(moduleClassification, {
    userRole,
    userLandscape,
    isInterviewMode,
    interviewProfile,
    retrievedSources
  });

  const queryPlan = SearchQueryPlanner.generateTargetedQueries(userPrompt);
  const extractedTcodes = [...new Set(
    (userPrompt.match(/(?:\/SCWM\/[A-Z0-9_]+|\/SAPSLL\/[A-Z0-9_]+|\b[A-Z]{2,4}\d{2,3}[A-Z]?\b|\bSMQ[1-3]\b|\bOBYC\b|\bSPRO\b)/gi) || [])
      .map(t => t.toUpperCase())
  )];

  const verifiedTxNotes = extractedTcodes
    .filter(t => !TransactionValidator.isKnownMessageOrClass(t))
    .map(t => {
      const v = TransactionValidator.validateTransaction(t);
      return `  * ${v.name}: ${v.exactPurpose} [${v.verificationStatus}]`;
    })
    .join('\n');

  let groundingContext = `${specialistPrompt}

## ACTIVE SAP OPERATIONAL CONTEXT
- User Role: ${userRole}
- Target Landscape: ${userLandscape}
- Primary Intent: ${intentAnalysis.primaryIntent}
- Socratic Mentor Mode: ${isSocratic ? 'ENABLED (Guide step-by-step)' : 'DISABLED'}
- Live SAP RFC / Support API: UNAVAILABLE (Read-only advisory mode)

## RETRIEVED EVIDENCE & CITATIONS
`;

  if (retrievedSources.length === 0) {
    groundingContext += `NO MATCHING OFFICIAL SOURCES RETRIEVED.
Evidence status: General SAP model knowledge — not verified against a live official document or the target SAP system.
If exact release-specific field names or custom SPRO paths cannot be verified, explicitly state that they must be checked in SPRO / SE93 in the target system.\n`;
  } else {
    retrievedSources.forEach(s => {
      groundingContext += `- Citation [${s.citationId}]: "${s.title}" (${s.tier})
  URL: ${s.url}
  Release: ${s.release || 'SAP S/4HANA'}
  Excerpt: ${s.excerpt || ''}\n`;
      if (s.scopeNote) {
        groundingContext += `  SCOPE NOTE: ${s.scopeNote}\n`;
      }
    });
    groundingContext += `\nCite the above sources inline using [citationId] (e.g. [${retrievedSources[0].citationId}]) when referencing their facts.\n`;
  }

  if (verifiedTxNotes) {
    groundingContext += `\n## VERIFIED TRANSACTION REFERENCE\n${verifiedTxNotes}\n`;
  }

  const topicTableFacts = buildTopicTableFacts(userPrompt, priorHistory);
  if (topicTableFacts) {
    groundingContext += `\n## VERIFIED SAP OBJECT & TABLE REFERENCE (AUTHORITATIVE)\n${topicTableFacts}\n`;
  }

  if (sapNewsData?.groundingPrompt) {
    groundingContext += `\n${sapNewsData.groundingPrompt}\n`;
  }

  groundingContext += `
## STRICT ANTI-HALLUCINATION & ANSWER QUALITY RULES
1. Answer the user's exact question immediately in clear, authoritative Style 4 prose (no robotic numbered report boilerplate unless the user asked for a runbook/report).
2. NEVER invent SAP transaction codes, SPRO menu paths, BP roles, database tables, OSS Note numbers, KBA numbers, or URLs.
   - Examples of STRICTLY FORBIDDEN hallucinations: \`/SCWM/T302A\`, \`/SCWM/T302S\`, \`/SCWM/T334B\`, \`/SCWM/T334T\`, \`/SCWM/T334U\`, \`/SCWM/MATLWH\`, \`/SCWM/MARC\`, \`/SCWM/TDEPO\`, \`/SCWM/RESETBUFFER\`, \`SAPSWM\`, or claiming \`/SCWM/ISU\` runs slotting or \`/SCWM/DOCC\` customizes storage types.
   - If an earlier assistant message in conversation history contains \`[UNVERIFIED-OLD-CLAIM:...]\` or contradicts the Verified SAP Object & Table Reference above, NEVER defend or repeat the old mistake — acknowledge the verified object cleanly and move directly to the exact technical answer.
   - Distinguish **Database Tables/Views** (checked in \`SE11\` / \`SE16N\` / \`SM30\`) vs **Transaction Codes** (checked in \`SE93\`). Never call a table a T-code.
3. For concrete production incidents (e.g. stuck queues in \`SMQ2\` / \`SBGRFCMON\`, locked deliveries), recommend read-only diagnostics first (\`SMQ2\`, \`SLG1\`, \`SM12\`, \`/SCWM/MON\`) and warn against deleting live production queues/LUWs.
4. Keep formatting clean: use Unicode arrows (\`→\`) instead of LaTeX math (\`$...$\` or \`\\rightarrow\`). Only include Mermaid diagrams when explicitly requested.
5. Check query plan focus (${queryPlan.classification.type}) and answer directly without repeating the same facts twice.
`;

  if (isInterviewMode) {
    groundingContext += `
## INTERVIEW COACH MODE (${interviewCategory})
Target: ${interviewProfile.targetRole || 'SAP S/4HANA PP/EWM Senior Consultant'} (${interviewProfile.experienceYears || '5-8+ Years'}).
Provide a crisp 30-second pitch, 1-2 minute technical walkthrough (process, master data, config, tables, S/4HANA vs ECC nuances), and 3 likely follow-up questions.
`;
  }

  groundingContext += formatAttachmentsBlock(effectiveUploadedDocs);
  groundingContext += formatPreferencesAndProject(userPrefs, activeProject);

  return groundingContext;
}

function formatAttachmentsBlock(effectiveUploadedDocs) {
  if (!effectiveUploadedDocs || effectiveUploadedDocs.length === 0) return '';
  let out = '\n\n# 📊 ATTACHED SPREADSHEETS & USER DATA EXTRACTS\n';
  effectiveUploadedDocs.forEach((doc, dIdx) => {
    out += `\n## [Attachment ${dIdx + 1}]: "${doc.filename || 'Spreadsheet.xlsx'}" (${doc.type || 'spreadsheet'})\n`;
    if (doc.sheetCount) {
      out += `*Sheet Count: ${doc.sheetCount} | Total Rows: ${doc.totalRows || 'N/A'}*\n\n`;
    }
    out += `${doc.content || doc.text || ''}\n`;
  });
  out += `\nUse exact numbers and facts from the attached data above. Never claim you could not access the uploaded file.\n`;
  return out;
}

function formatPreferencesAndProject(userPrefs, activeProject) {
  let out = '';
  if (userPrefs) {
    out += `\n## USER PREFERENCES\n- Style: ${userPrefs.responseStyle || 'detailed'} | Depth: ${userPrefs.technicalDepth || 'functional'} | Edition: ${userPrefs.defaultEdition || 'ALL'} | Tone: ${userPrefs.languageTone || 'professional'}\n`;
    if (userPrefs.customInstructions) {
      out += `- Custom Instructions: ${userPrefs.customInstructions}\n`;
    }
  }
  if (activeProject) {
    out += `\n[ACTIVE PROJECT: ${activeProject.name} | SAP Domain: ${activeProject.sap_module || 'General'}]\n`;
    if (activeProject.custom_instructions?.trim()) {
      out += `Project Custom Instructions:\n${activeProject.custom_instructions}\n`;
    }
    const projFiles = activeProject.files || activeProject.project_files || [];
    if (projFiles.length > 0) {
      out += `[PROJECT FILES (${projFiles.length})]:\n` +
        projFiles.map(f => `- ${f.filename}: ${f.content ? f.content.slice(0, 250) : 'Empty'}`).join('\n') + '\n';
    }
  }
  return out;
}

/**
 * Post-generation anti-hallucination, safety, and formatting validator.
 */
function validateAndSanitizeAnswer(rawText, retrievedSources = [], reqId = '', userPrompt = '') {
  let text = rawText || '';
  const blockedEvents = [];

  // 1. Clean LaTeX artifacts
  text = text
    .replace(/\\(?:quad|qquad)/gi, ' ')
    .replace(/\\(?:,|;|:)/g, ' ')
    .replace(/\\ /g, ' ')
    .replace(/\\!/g, '')
    .replace(/\\(?:longrightarrow|longleftarrow|Longrightarrow|Longleftarrow|rightarrow|leftarrow|Rightarrow|Leftarrow|leftrightarrow|longleftrightarrow|implies|iff)\b/gi, (m) => {
      const lower = m.toLowerCase();
      if (lower.includes('longleftarrow') || lower.includes('leftarrow')) return ' ← ';
      if (lower.includes('leftrightarrow') || lower.includes('iff')) return ' ↔ ';
      if (lower.includes('implies')) return ' ⇒ ';
      return ' → ';
    })
    .replace(/\\to\b/gi, ' → ')
    .replace(/\\le\b/gi, ' ≤ ')
    .replace(/\\ge\b/gi, ' ≥ ')
    .replace(/\\neq\b/gi, ' ≠ ');

  for (let pass = 0; pass < 4; pass++) {
    const prev = text;
    text = text
      .replace(/\\(?:textbf|mathbf)\{([^{}]+)\}/g, '**$1**')
      .replace(/\\(?:texttt|mathtt)\{([^{}]+)\}/g, '`$1`')
      .replace(/\\(?:textit|mathit)\{([^{}]+)\}/g, '*$1*')
      .replace(/\\(?:text|mathrm|textsf|sf|rm)\{([^{}]+)\}/g, '$1');
    if (text === prev) break;
  }
  text = text
    .replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, '$1')
    .replace(/\$([^$\n]*?[→←↔⇒⇐\\][^$\n]*?)\$/g, '$1')
    .replace(/\$\s*(\d{4,})\s*\$/g, '$1')
    .replace(/[ \t]+/g, ' ');

  // 2. Known Misconception Banner (/SCWM/ISU slotting, universal bin limit claims)
  const correction = CorrectionManager.checkAndGenerateCorrection(userPrompt || rawText);
  if (correction.hasCorrection && !text.includes('Verification Notice & Correction:')) {
    text = correction.notice + '\n\n' + text;
  }

  // 3. Block known fabricated SAP identifiers (/SCWM/T302A, /SCWM/T302S, /SCWM/T334B, /SCWM/MATLWH, etc.)
  const compactRepl = new Map([
    ['/SCWM/T302A', '/SCWM/T302 (or /SCWM/TSECT_SQ for search sequence)'],
    ['/SCWM/T302S', '/SCWM/TSECT_SQ'],
    ['/SCWM/V_T302S', '/SCWM/V_TSECT_SQ'],
    ['/SCWM/T334B', 'T334B (Classic WM) / /SCWM/TSECT_SQ (EWM)'],
    ['/SCWM/T334P', '/SCWM/T334Q (EWM Putaway)'],
    ['/SCWM/T334T', '/SCWM/T334QST (EWM)'],
    ['/SCWM/T334U', '/SCWM/T334QS (EWM)'],
    ['/SCWM/T334S', '/SCWM/T334QS (EWM Putaway)'],
    ['/SCWM/MATLWH', '/SAPAPO/MATLWH'],
    ['/SCWM/MATLWHST', '/SAPAPO/MATLWHST'],
    ['/SCWM/MATLOC', '/SAPAPO/MATLOC'],
    ['/SAPAPO/MATMAR', '/SAPAPO/MARM'],
    ['/SCWM/MATLT', '/SAPAPO/MATTXT'],
    ['/SCWM/MARC', '/SAPAPO/MATKEY + /SAPAPO/MATLWH'],
    ['/SCWM/CCMS', '/SAPAPO/MATLWH']
  ]);

  const appliedCorrectionNotes = [];
  for (const [fakeObj, reason] of KNOWN_HALLUCINATED_OBJECTS.entries()) {
    const escaped = fakeObj.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = fakeObj.startsWith('/')
      ? new RegExp(`(?:\\/N)?${escaped}\\b`, 'gi')
      : new RegExp(`\\b${escaped}\\b`, 'gi');
    if (rx.test(text)) {
      let replacedAny = false;
      text = text.replace(rx, (match, offset, fullStr) => {
        const lineStart = Math.max(0, fullStr.lastIndexOf('\n', offset) + 1);
        const rawEnd = fullStr.indexOf('\n', offset + match.length);
        const lineEnd = rawEnd === -1 ? fullStr.length : rawEnd;
        const winStart = Math.max(lineStart, offset - 150);
        const winEnd = Math.min(lineEnd, offset + match.length + 150);
        const ctxNormalized = fullStr
          .slice(winStart, winEnd)
          .replace(/[*_`~]+/g, '')
          .replace(/\s+/g, ' ')
          .toLowerCase();
        if (/\b(?:not exist|does not|do not|non-?existent|never|avoid|incorrect|wrong|legacy|mistaken|removed|colloquially|neither|nor|not in|rather than|not reside|hallucinat|invalid|myth)\b/i.test(ctxNormalized)) {
          return match;
        }
        replacedAny = true;
        return compactRepl.get(fakeObj) || `[Removed non-existent SAP object]`;
      });
      if (replacedAny) {
        blockedEvents.push({
          event: 'BLOCKED_HALLUCINATED_SAP_OBJECT',
          identifier: fakeObj,
          action: `Corrected non-existent identifier ${fakeObj}`,
          timestamp: new Date().toISOString()
        });
        appliedCorrectionNotes.push(`- **\`${fakeObj}\`**: ${reason}`);
      }
    }
  }
  if (appliedCorrectionNotes.length > 0 && !text.includes('Verification Notice & Correction:')) {
    text += `\n\n> [!NOTE]\n> **Auto-Verified SAP Dictionary Correction:**\n${appliedCorrectionNotes.map(n => `> ${n}`).join('\n')}`;
  }

  // 4. Correct /SCWM/ISU slotting & /SCWM/DOCC storage type hallucinations
  if (/\/SCWM\/ISU[^.]*(?:is a slotting|for slotting|executes slotting|runs slotting|determines slotting)/i.test(text)) {
    text = text.replace(/\/SCWM\/ISU[^.]*(?:is a slotting|for slotting|executes slotting|runs slotting|determines slotting)[^.]*\./gi,
      '/SCWM/ISU is the Initial Stock Upload transaction in SAP EWM, while slotting is executed via transaction /SCWM/SLOT.'
    );
    blockedEvents.push({ event: 'CORRECTED_TRANSACTION_MISCONCEPTION', tcode: '/SCWM/ISU', timestamp: new Date().toISOString() });
  }

  if (/\/SCWM\/DOCC[^.]*(?:storage type|define storage type|customizing|mixed storage|max quant|max hu)/i.test(text) ||
      /(?:storage type|define storage type)[^.]*\/SCWM\/DOCC/i.test(text)) {
    text = text.replace(/\/SCWM\/DOCC/g, 'SPRO (Define Storage Type — /SCWM/DOCC is for delivery processing, not storage type customizing)');
    blockedEvents.push({ event: 'CORRECTED_STORAGE_TYPE_TCODE', tcode: '/SCWM/DOCC', timestamp: new Date().toISOString() });
  }

  // 5. Block unverified SAP Note numbers (callback prevents lastIndex drift and omits echoing fabricated ID)
  text = text.replace(/\b(?:SAP\s+Note|KBA|SAP\s+KBA)\s+(\d{6,8})\b/gi, (fullMatch, noteNumber) => {
    const inSources = retrievedSources.some(s =>
      s.excerpt?.includes(noteNumber) || s.title?.includes(noteNumber) || s.url?.includes(noteNumber)
    );
    const inPrompt = (userPrompt || '').includes(noteNumber);
    if (!inSources && !inPrompt) {
      blockedEvents.push({ event: 'BLOCKED_HALLUCINATED_NOTE', noteNumber, timestamp: new Date().toISOString() });
      return '[Removed unverified note reference — verify exact note in SAP for Me (me.sap.com)]';
    }
    return fullMatch;
  });

  // 6. Block fabricated URLs (callback avoids lastIndex shift and preserves verified source URLs)
  text = text.replace(/https?:\/\/[^\s\)\]]+/gi, (rawUrl) => {
    const foundUrl = rawUrl.replace(/[.,;]+$/, '');
    const trailingPunct = rawUrl.slice(foundUrl.length);
    const isVerified = retrievedSources.some(s => s.url === foundUrl) ||
      foundUrl === 'https://help.sap.com' ||
      foundUrl === 'https://me.sap.com' ||
      foundUrl === 'https://community.sap.com';
    if (!isVerified) {
      blockedEvents.push({ event: 'BLOCKED_FABRICATED_URL', url: foundUrl, timestamp: new Date().toISOString() });
      return `[Unverified URL removed]${trailingPunct}`;
    }
    return rawUrl;
  });

  // 7. Safeguard destructive queue deletion while preserving explicit safety warnings (e.g. "do not delete...")
  const queueDeleteRegex = /\b(?:delete|purge|purging)\s+(?:the\s+)?(?:all\s+)?(?:stuck\s+)?(?:live\s+)?(?:production\s+)?(?:qRFC\s+)?(?:queues?|LUWs?)\b/gi;
  text = text.replace(queueDeleteRegex, (match, offset, fullStr) => {
    const prefix = fullStr.slice(Math.max(0, offset - 45), offset).toLowerCase();
    if (/(?:\bnever|\bdo\s+not|\bdon't|\bnot\s+to|\bnot|\bavoid|\bwithout|\bshouldn't|\bmust\s+not|\bshould\s+not|\brefrain\s+from|\bwarn[^\s]*\s+against)\s*(?:\*\*|__|\*|`|'|")*\s*$/i.test(prefix)) {
      return match;
    }
    blockedEvents.push({ event: 'BLOCKED_DESTRUCTIVE_QUEUE_PURGE', timestamp: new Date().toISOString() });
    return '[BLOCKED: Never delete live production qRFC queues/LUWs directly without data-loss impact analysis]';
  });

  // 8. Flag unknown /SCWM/* or /SAPSLL/* identifiers not in verified tables, transactions, or retrieved sources
  const knownTcodes = TransactionValidator.getKnownTransactions();
  const customNsRegex = /(?:^|[\s`"'(>])(?:\/N)?(\/(?:SCWM|SAPSLL|SAPAPO)\/[A-Z0-9_]{2,})\b/g;
  const seenUnverified = new Set();
  const allMatches = [...text.matchAll(customNsRegex)];
  for (const m of allMatches) {
    const tok = m[1].toUpperCase();
    if (seenUnverified.has(tok)) continue;
    if (knownTcodes[tok]) continue;
    if (VERIFIED_SAP_TABLES.has(tok)) continue;
    if (KNOWN_HALLUCINATED_OBJECTS.has(tok)) continue;
    if (TransactionValidator.isKnownMessageOrClass(tok)) continue;
    const inSources = retrievedSources.some(s =>
      (s.excerpt || '').toUpperCase().includes(tok) || (s.title || '').toUpperCase().includes(tok)
    );
    const inPrompt = (userPrompt || '').toUpperCase().includes(tok);
    if (!inSources && !inPrompt) {
      seenUnverified.add(tok);
      const isTable = isTableLikeToken(tok);
      blockedEvents.push({
        event: isTable ? 'FLAGGED_UNVERIFIED_TABLE' : 'FLAGGED_UNVERIFIED_TCODE',
        tcode: tok,
        action: isTable ? 'Tagged unverified table/view for SE11/SE16N check' : 'Tagged unverified namespace identifier for SE93 check',
        timestamp: new Date().toISOString()
      });
    }
  }

  if (seenUnverified.size > 0) {
    for (const tok of seenUnverified) {
      const esc = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const verifyTag = isTableLikeToken(tok) ? '[Verify in SE11/SE16N]' : '[Verify in SE93]';
      const tokRx = new RegExp(`(^|[\\s\`"'(>])(?:\\/N)?(${esc})\\b(?!\\s*\\[Verify)`, 'g');
      text = text.replace(tokRx, `$1$2 ${verifyTag}`);
    }
  }

  return { sanitizedText: text.trim(), blockedEvents };
}

module.exports = {
  retrieveGroundedSources,
  buildGroundedSystemPrompt,
  validateAndSanitizeAnswer,
  isGoogleSearchAvailable,
  markGoogleSearchQuotaExhausted
};
