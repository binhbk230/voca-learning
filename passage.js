// Constants
const GEMINI_API_URLS = [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent',
    'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent'
];
const WORKING_URL_STORAGE = 'vocaLearningWorkingUrl';

// DOM Elements
const passageInput = document.getElementById('passageInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const clearBtn = document.getElementById('passage-clearBtn');
const apiKeySection = document.getElementById('passage-apiKeySection');
const loadingSection = document.getElementById('passage-loadingSection');
const resultSection = document.getElementById('passage-resultSection');
const errorSection = document.getElementById('passage-errorSection');
const errorMessage = document.getElementById('passage-errorMessage');

const idiomsContent = document.getElementById('idiomsContent');
const technicalContent = document.getElementById('technicalContent');
const keyVocabContent = document.getElementById('keyVocabContent');
const patternsContent = document.getElementById('patternsContent');

let currentApiKey = '';

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    await loadApiKey();

    analyzeBtn.addEventListener('click', analyzePassage);
    clearBtn.addEventListener('click', clearPassage);

    passageInput.addEventListener('input', autoResize);

    // Result tab switching
    document.querySelectorAll('.result-tab').forEach(tab => {
        tab.addEventListener('click', () => switchResultTab(tab.dataset.tab));
    });
});

function autoResize() {
    passageInput.style.height = 'auto';
    passageInput.style.height = passageInput.scrollHeight + 'px';
}

// Load API key from server environment
async function loadApiKey() {
    try {
        const res = await fetch('/api/config');
        if (!res.ok) {
            const err = await res.json();
            showApiKeySection();
            console.error(err.error);
            return;
        }
        const data = await res.json();
        currentApiKey = data.apiKey;
        hideAllSections();
    } catch (e) {
        showApiKeySection();
    }
}

function clearPassage() {
    passageInput.value = '';
    passageInput.style.height = 'auto';
    hideAllSections();
}

// Analyze passage
async function analyzePassage() {
    const text = passageInput.value.trim();

    if (!text) {
        alert('Vui lòng nhập đoạn văn cần phân tích');
        return;
    }

    if (!currentApiKey) {
        showApiKeySection();
        return;
    }

    showLoadingSection();

    try {
        const result = await callGemini(buildPrompt(text));
        const parsed = parseResult(result);
        renderResult(parsed);
    } catch (error) {
        showError(error.message);
    }
}

// Build Gemini prompt
function buildPrompt(text) {
    return `Bạn là một chuyên gia ngôn ngữ tiếng Anh. Hãy phân tích đoạn văn dưới đây và trả về JSON theo đúng cấu trúc yêu cầu.

ĐOẠN VĂN:
"""
${text}
"""

Trả về JSON theo cấu trúc sau (KHÔNG thêm markdown, backtick hay text bên ngoài JSON):

{
  "idioms": [
    {
      "phrase": "cụm từ/thành ngữ/slang",
      "type": "Idiom | Collocation | Slang | Phrasal Verb",
      "meaning": "Nghĩa tiếng Việt",
      "context": "Giải thích ngữ cảnh sử dụng trong đoạn văn",
      "example": "Câu ví dụ khác bằng tiếng Anh (có dịch tiếng Việt trong ngoặc)"
    }
  ],
  "technical": [
    {
      "term": "thuật ngữ",
      "partOfSpeech": "noun | verb | adjective | ...",
      "meaning": "Nghĩa tiếng Việt",
      "contextExample": "Câu ví dụ trích từ hoặc liên quan đến đoạn văn"
    }
  ],
  "keyVocab": [
    {
      "word": "từ vựng",
      "ipa": "/phiên âm IPA/",
      "partOfSpeech": "noun | verb | adjective | adverb | ...",
      "meaning": "Nghĩa tiếng Việt chính",
      "usage": "Cách sử dụng phổ biến hoặc lưu ý quan trọng",
      "example": "Câu ví dụ ngắn bằng tiếng Anh (có dịch tiếng Việt trong ngoặc)"
    }
  ],
  "patterns": [
    {
      "patternName": "Tên mẫu câu (ví dụ: Present Perfect, Conditional Type 2, Passive Voice...)",
      "structure": "Cấu trúc cú pháp (ví dụ: S + have/has + V3, If + S + V2, S + be + V3...)",
      "explanation": "Giải thích ngắn gọn công dụng và ý nghĩa của mẫu câu này bằng tiếng Việt",
      "sentenceInPassage": "Câu trích từ đoạn văn mịnh họa mẫu câu này",
      "anotherExample": "Một câu ví dụ khác sứ dụng cùng mẫu câu (có dịch tiếng Việt trong ngoặc)"
    }
  ]
}

HƯỚNG DẪN:
- idioms: Tìm TẤT CẢ idiom, collocation nổi bật, phrasal verb, slang có trong đoạn văn. Nếu không có thì trả mảng rỗng [].
- technical: Liệt kê các thuật ngữ chuyên môn liên quan đến chủ đề. Nếu không có thì trả mảng rỗng [].
- keyVocab: Chọn 10-15 từ vựng QUAN TRỌNG NHẤT để hiểu đoạn văn. Ưu tiên từ ít phổ biến, từ học thuật, từ có nhiều nghĩa.
- patterns: Phân tích TẤT CẢ các mẫu câu ngữ pháp nổi bật có trong đoạn văn (thì, bị động, câu điều kiện, đảo ngữ, mệnh đề quan hệ...). Mỗi mẫu câu chỉ liệt kê 1 lần dù xuất hiện nhiều lần. Nếu không có thì trả mảng rỗng [].
- Chỉ trả về JSON thuần, không thêm bất kỳ text nào khác.`;
}

// Call Gemini API
async function callGemini(prompt) {
    const requestBody = {
        contents: [{ parts: [{ text: prompt }] }]
    };

    const workingUrl = localStorage.getItem(WORKING_URL_STORAGE);
    if (workingUrl) {
        try {
            return await tryFetch(workingUrl, requestBody);
        } catch (_) {
            // fallthrough to try all URLs
        }
    }

    let lastError = null;
    for (const url of GEMINI_API_URLS) {
        try {
            const result = await tryFetch(url, requestBody);
            localStorage.setItem(WORKING_URL_STORAGE, url);
            return result;
        } catch (error) {
            lastError = error;
        }
    }

    throw lastError || new Error('Không thể kết nối với Gemini API');
}

async function tryFetch(url, requestBody) {
    const response = await fetch(`${url}?key=${currentApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        if (response.status === 400) {
            const err = await response.json();
            throw new Error(`API key không hợp lệ: ${err.error?.message || ''}`);
        } else if (response.status === 403) {
            throw new Error('API key không có quyền truy cập');
        } else if (response.status === 404) {
            throw new Error('Model không tồn tại (404)');
        } else if (response.status === 429) {
            throw new Error('Đã vượt quá giới hạn API. Vui lòng thử lại sau.');
        }
        throw new Error(`Lỗi API: ${response.status}`);
    }

    const data = await response.json();
    if (!data.candidates?.[0]?.content) {
        throw new Error('Không nhận được kết quả từ API');
    }
    return data.candidates[0].content.parts[0].text;
}

// Parse JSON result from Gemini
function parseResult(text) {
    let json = text.trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

    const parsed = JSON.parse(json);
    return {
        idioms: parsed.idioms || [],
        technical: parsed.technical || [],
        keyVocab: parsed.keyVocab || [],
        patterns: parsed.patterns || []
    };
}

// Render all result sections
function renderResult(data) {
    renderIdioms(data.idioms);
    renderTechnical(data.technical);
    renderKeyVocab(data.keyVocab);
    renderPatterns(data.patterns);

    hideAllSections();
    resultSection.style.display = 'block';
    // Default to first tab that has content
    const firstWithContent = data.idioms.length > 0 ? 'idioms'
        : data.technical.length > 0 ? 'technical'
        : data.keyVocab.length > 0 ? 'keyvocab' : 'patterns';
    switchResultTab(firstWithContent);
}

// Render Idioms & Slang
function renderIdioms(idioms) {
    if (!idioms.length) {
        idiomsContent.innerHTML = `
            <div class="empty-analysis">
                <span>🔍</span>
                <p>Không tìm thấy idiom, collocation hoặc slang đáng chú ý trong đoạn văn này.</p>
            </div>`;
        return;
    }

    idiomsContent.innerHTML = idioms.map((item, i) => `
        <div class="vocab-card idiom-card">
            <div class="vocab-card-header">
                <span class="vocab-phrase">${escapeHtml(item.phrase)}</span>
                <span class="vocab-badge badge-idiom">${escapeHtml(item.type)}</span>
            </div>
            <div class="vocab-meaning">📖 <strong>Nghĩa:</strong> ${escapeHtml(item.meaning)}</div>
            <div class="vocab-context">📍 <strong>Ngữ cảnh:</strong> ${escapeHtml(item.context)}</div>
            <div class="vocab-example">💡 <strong>Ví dụ:</strong> <em>${escapeHtml(item.example)}</em></div>
        </div>
    `).join('');
}

// Render Technical Vocabulary
function renderTechnical(technical) {
    if (!technical.length) {
        technicalContent.innerHTML = `
            <div class="empty-analysis">
                <span>🔍</span>
                <p>Không tìm thấy thuật ngữ chuyên ngành trong đoạn văn này.</p>
            </div>`;
        return;
    }

    technicalContent.innerHTML = `
        <div class="tech-table-wrapper">
            <table class="tech-table">
                <thead>
                    <tr>
                        <th>Từ vựng</th>
                        <th>Loại từ</th>
                        <th>Nghĩa tiếng Việt</th>
                        <th>Ví dụ trong ngữ cảnh</th>
                    </tr>
                </thead>
                <tbody>
                    ${technical.map(item => `
                        <tr>
                            <td><strong class="tech-term">${escapeHtml(item.term)}</strong></td>
                            <td><span class="pos-badge">${escapeHtml(item.partOfSpeech)}</span></td>
                            <td>${escapeHtml(item.meaning)}</td>
                            <td><em>${escapeHtml(item.contextExample)}</em></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>`;
}

// Render Key Vocabulary
function renderKeyVocab(keyVocab) {
    if (!keyVocab.length) {
        keyVocabContent.innerHTML = `
            <div class="empty-analysis">
                <span>🔍</span>
                <p>Không có từ vựng cốt lõi được tìm thấy.</p>
            </div>`;
        return;
    }

    keyVocabContent.innerHTML = `
        <div class="keyvocab-count">${keyVocab.length} từ được chọn lọc</div>
        <div class="keyvocab-grid">
            ${keyVocab.map((item, i) => `
                <div class="keyvocab-card">
                    <div class="keyvocab-header">
                        <span class="keyvocab-num">${i + 1}</span>
                        <span class="keyvocab-word">${escapeHtml(item.word)}</span>
                        <span class="keyvocab-pos">${escapeHtml(item.partOfSpeech)}</span>
                    </div>
                    <div class="keyvocab-ipa">${escapeHtml(item.ipa)}</div>
                    <div class="keyvocab-meaning">🇻🇳 ${escapeHtml(item.meaning)}</div>
                    <div class="keyvocab-usage">📌 ${escapeHtml(item.usage)}</div>
                    <div class="keyvocab-example">💡 <em>${escapeHtml(item.example)}</em></div>
                </div>
            `).join('')}
        </div>`;
}

// Render Sentence Patterns
function renderPatterns(patterns) {
    if (!patterns.length) {
        patternsContent.innerHTML = `
            <div class="empty-analysis">
                <span>🔍</span>
                <p>Không tìm thấy mẫu câu đáng chú ý trong đoạn văn này.</p>
            </div>`;
        return;
    }

    patternsContent.innerHTML = patterns.map((item, i) => `
        <div class="pattern-card">
            <div class="pattern-header">
                <span class="pattern-num">${i + 1}</span>
                <span class="pattern-name">${escapeHtml(item.patternName)}</span>
            </div>
            <div class="pattern-structure">
                <span class="pattern-structure-label">Cấu trúc</span>
                <code class="pattern-struct-code">${escapeHtml(item.structure)}</code>
            </div>
            <div class="pattern-explanation">📖 <strong>Công dụng:</strong> ${escapeHtml(item.explanation)}</div>
            <div class="pattern-in-passage">
                <span class="pattern-label-tag">Trong đoạn văn</span>
                <blockquote class="pattern-quote">${escapeHtml(item.sentenceInPassage)}</blockquote>
            </div>
            <div class="pattern-another">💡 <strong>Ví dụ khác:</strong> <em>${escapeHtml(item.anotherExample)}</em></div>
        </div>
    `).join('');
}

// Switch between result tabs
function switchResultTab(tabId) {
    document.querySelectorAll('.result-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    document.querySelectorAll('.result-tab-content').forEach(panel => {
        panel.classList.toggle('active', panel.id === `tab-${tabId}`);
    });
}

// Escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show/Hide sections
function hideAllSections() {
    apiKeySection.style.display = 'none';
    loadingSection.style.display = 'none';
    resultSection.style.display = 'none';
    errorSection.style.display = 'none';
}

function showApiKeySection() {
    hideAllSections();
    apiKeySection.style.display = 'block';
}

function showLoadingSection() {
    hideAllSections();
    loadingSection.style.display = 'flex';
}

function showError(message) {
    hideAllSections();
    errorMessage.textContent = message;
    errorSection.style.display = 'block';
    setTimeout(() => { errorSection.style.display = 'none'; }, 6000);
}
