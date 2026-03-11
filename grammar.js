// Constants
const GEMINI_API_URLS = [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent',
    'https://generativelanguage.googleapis.com/v1/models/gemini-3-flash-preview:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent',
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent',
    'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent'
];
const API_KEY_STORAGE = 'vocaLearningApiKey';
const WORKING_URL_STORAGE = 'vocaLearningWorkingUrl';

// DOM Elements
const textInput = document.getElementById('textInput');
const checkBtn = document.getElementById('checkBtn');
const clearBtn = document.getElementById('clearBtn');
const apiKeySection = document.getElementById('apiKeySection');
const apiKeyInput = document.getElementById('apiKeyInput');
const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
const loadingSection = document.getElementById('loadingSection');
const resultSection = document.getElementById('resultSection');
const errorSection = document.getElementById('errorSection');
const correctedText = document.getElementById('correctedText');
const errorsList = document.getElementById('errorsList');
const originalText = document.getElementById('originalText');
const finalText = document.getElementById('finalText');
const errorMessage = document.getElementById('errorMessage');
const copyBtn = document.getElementById('copyBtn');

let currentApiKey = '';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkApiKey();
    
    // Event listeners
    checkBtn.addEventListener('click', checkGrammar);
    clearBtn.addEventListener('click', clearText);
    saveApiKeyBtn.addEventListener('click', saveApiKey);
    copyBtn.addEventListener('click', copyToClipboard);
    
    // Auto-resize textarea
    textInput.addEventListener('input', autoResize);
});

// Auto resize textarea
function autoResize() {
    textInput.style.height = 'auto';
    textInput.style.height = textInput.scrollHeight + 'px';
}

// Check if API key exists
function checkApiKey() {
    const savedKey = localStorage.getItem(API_KEY_STORAGE);
    if (savedKey) {
        currentApiKey = savedKey;
        hideAllSections();
    } else {
        showApiKeySection();
    }
}

// Save API Key
function saveApiKey() {
    const key = apiKeyInput.value.trim();
    if (!key) {
        alert('Vui lòng nhập API key');
        return;
    }
    
    localStorage.setItem(API_KEY_STORAGE, key);
    currentApiKey = key;
    apiKeyInput.value = '';
    hideAllSections();
    alert('✅ Đã lưu API key thành công!');
}

// Clear text
function clearText() {
    textInput.value = '';
    hideAllSections();
    textInput.style.height = 'auto';
}

// Check Grammar
async function checkGrammar() {
    const text = textInput.value.trim();
    
    if (!text) {
        alert('Vui lòng nhập văn bản cần kiểm tra');
        return;
    }
    
    if (!currentApiKey) {
        showApiKeySection();
        return;
    }
    
    showLoadingSection();
    
    try {
        const result = await analyzeGrammar(text);
        displayResult(text, result);
    } catch (error) {
        showError(error.message);
    }
}

// Analyze Grammar using Gemini API
async function analyzeGrammar(text) {
    const prompt = `Bạn là một giáo viên tiếng Anh chuyên nghiệp. Hãy phân tích và sửa lỗi ngữ pháp cho đoạn văn sau:

"${text}"

Vui lòng trả lời theo định dạng JSON chính xác như sau (KHÔNG THÊM bất kỳ text nào khác ngoài JSON):

{
  "correctedText": "[Văn bản đã được sửa đúng ngữ pháp hoàn toàn]",
  "errors": [
    {
      "original": "[Cụm từ/câu bị sai]",
      "corrected": "[Cụm từ/câu đã sửa]",
      "errorType": "[Loại lỗi: Grammar/Spelling/Punctuation/Word Choice/Tense/...]",
      "explanation": "[Giải thích tại sao sai và cách sửa bằng tiếng Việt]"
    }
  ],
  "summary": "[Tóm tắt ngắn gọn về chất lượng văn bản và các điểm cần cải thiện]"
}

QUAN TRỌNG:
- Chỉ trả về JSON thuần, không thêm markdown, backticks, hay text giải thích
- Liệt kê TẤT CẢ các lỗi tìm thấy
- Giải thích bằng tiếng Việt dễ hiểu
- Nếu văn bản hoàn hảo, errors = [] và summary nói rõ "Văn bản không có lỗi"`;

    const requestBody = {
        contents: [{
            parts: [{
                text: prompt
            }]
        }]
    };
    
    // Try to use previously working URL first
    const workingUrl = localStorage.getItem(WORKING_URL_STORAGE);
    if (workingUrl) {
        try {
            return await tryFetchWithUrl(workingUrl, requestBody);
        } catch (error) {
            console.log('Previously working URL failed, trying alternatives...');
        }
    }
    
    // Try all URLs until one works
    let lastError = null;
    for (const url of GEMINI_API_URLS) {
        try {
            const result = await tryFetchWithUrl(url, requestBody);
            localStorage.setItem(WORKING_URL_STORAGE, url);
            return result;
        } catch (error) {
            lastError = error;
            console.log(`URL ${url} failed:`, error.message);
        }
    }
    
    throw lastError || new Error('Không thể kết nối với Gemini API');
}

// Try to fetch with a specific URL
async function tryFetchWithUrl(url, requestBody) {
    const response = await fetch(`${url}?key=${currentApiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
        if (response.status === 400) {
            const errorData = await response.json();
            throw new Error(`API key không hợp lệ: ${errorData.error?.message || ''}`);
        } else if (response.status === 403) {
            throw new Error('API key không có quyền truy cập');
        } else if (response.status === 404) {
            throw new Error('Model không tồn tại (404)');
        } else if (response.status === 429) {
            throw new Error('Đã vượt quá giới hạn API');
        } else {
            throw new Error(`Lỗi API: ${response.status}`);
        }
    }
    
    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error('Không nhận được kết quả từ API');
    }
    
    const resultText = data.candidates[0].content.parts[0].text;
    
    // Parse JSON from result
    try {
        // Remove markdown code blocks if present
        let jsonText = resultText.trim();
        jsonText = jsonText.replace(/^```json\n?/i, '');
        jsonText = jsonText.replace(/^```\n?/i, '');
        jsonText = jsonText.replace(/\n?```$/i, '');
        jsonText = jsonText.trim();
        
        const parsed = JSON.parse(jsonText);
        return parsed;
    } catch (e) {
        console.error('Failed to parse JSON:', resultText);
        throw new Error('Không thể parse kết quả từ API. Vui lòng thử lại.');
    }
}

// Display Result
function displayResult(originalTextStr, result) {
    hideAllSections();
    
    // Display corrected text
    correctedText.textContent = result.correctedText || originalTextStr;
    
    // Display errors list
    if (result.errors && result.errors.length > 0) {
        errorsList.innerHTML = result.errors.map((error, index) => `
            <div class="error-item">
                <div class="error-header">
                    <span class="error-number">#${index + 1}</span>
                    <span class="error-type">${escapeHtml(error.errorType || 'Grammar')}</span>
                </div>
                <div class="error-content">
                    <div class="error-original">
                        <strong>❌ Sai:</strong> <code>${escapeHtml(error.original)}</code>
                    </div>
                    <div class="error-corrected">
                        <strong>✅ Đúng:</strong> <code>${escapeHtml(error.corrected)}</code>
                    </div>
                    <div class="error-explanation">
                        <strong>💡 Giải thích:</strong> ${escapeHtml(error.explanation)}
                    </div>
                </div>
            </div>
        `).join('');
    } else {
        errorsList.innerHTML = `
            <div class="no-errors">
                <div style="font-size: 3rem; margin-bottom: 10px;">🎉</div>
                <h3>Tuyệt vời! Văn bản không có lỗi ngữ pháp</h3>
                <p>${escapeHtml(result.summary || 'Văn bản của bạn đã đúng ngữ pháp.')}</p>
            </div>
        `;
    }
    
    // Display comparison
    originalText.innerHTML = highlightText(originalTextStr, result.errors);
    finalText.textContent = result.correctedText || originalTextStr;
    
    // Show summary if exists
    if (result.summary && result.errors && result.errors.length > 0) {
        const summaryDiv = document.createElement('div');
        summaryDiv.className = 'summary-section';
        summaryDiv.innerHTML = `
            <h4>📊 Tổng kết</h4>
            <p>${escapeHtml(result.summary)}</p>
        `;
        errorsList.insertBefore(summaryDiv, errorsList.firstChild);
    }
    
    resultSection.style.display = 'block';
}

// Highlight errors in original text
function highlightText(text, errors) {
    if (!errors || errors.length === 0) {
        return escapeHtml(text);
    }
    
    let highlightedText = escapeHtml(text);
    
    // Sort errors by length (longest first) to avoid nested replacements
    const sortedErrors = [...errors].sort((a, b) => b.original.length - a.original.length);
    
    sortedErrors.forEach((error, index) => {
        const escapedOriginal = escapeHtml(error.original);
        const regex = new RegExp(escapedOriginal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        highlightedText = highlightedText.replace(regex, 
            `<mark class="error-highlight" title="${escapeHtml(error.errorType)}">${escapedOriginal}</mark>`
        );
    });
    
    return highlightedText;
}

// Copy to clipboard
function copyToClipboard() {
    const text = correctedText.textContent;
    navigator.clipboard.writeText(text).then(() => {
        // Change button text temporarily
        const originalHTML = copyBtn.innerHTML;
        copyBtn.innerHTML = '✅ Đã copy!';
        copyBtn.style.background = '#10b981';
        
        setTimeout(() => {
            copyBtn.innerHTML = originalHTML;
            copyBtn.style.background = '';
        }, 2000);
    }).catch(err => {
        alert('Không thể copy. Vui lòng copy thủ công.');
    });
}

// Escape HTML
function escapeHtml(text) {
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
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        errorSection.style.display = 'none';
    }, 5000);
}
