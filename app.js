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
const HISTORY_STORAGE = 'vocaLearningHistory';
const WORKING_URL_STORAGE = 'vocaLearningWorkingUrl';

// DOM Elements
const wordInput = document.getElementById('wordInput');
const searchBtn = document.getElementById('searchBtn');
const apiKeySection = document.getElementById('apiKeySection');
const apiKeyInput = document.getElementById('apiKeyInput');
const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
const loadingSection = document.getElementById('loadingSection');
const resultSection = document.getElementById('resultSection');
const errorSection = document.getElementById('errorSection');
const resultWord = document.getElementById('resultWord');
const pronunciation = document.getElementById('pronunciation');
const resultContent = document.getElementById('resultContent');
const errorMessage = document.getElementById('errorMessage');
const pronounceBtn = document.getElementById('pronounceBtn');

let currentApiKey = '';
let currentWord = '';
let currentPronunciation = '';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkApiKey();
    
    // Event listeners
    searchBtn.addEventListener('click', searchWord);
    wordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchWord();
    });
    saveApiKeyBtn.addEventListener('click', saveApiKey);
    pronounceBtn.addEventListener('click', pronounceWord);
});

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

// Search Word
async function searchWord() {
    const word = wordInput.value.trim();
    
    if (!word) {
        alert('Vui lòng nhập từ cần tra');
        return;
    }
    
    if (!currentApiKey) {
        showApiKeySection();
        return;
    }
    
    currentWord = word;
    showLoadingSection();
    
    try {
        const result = await lookupWord(word);
        saveToHistory(word, result);
        displayResult(word, result);
    } catch (error) {
        showError(error.message);
    }
}

// Lookup word using Gemini API
async function lookupWord(word) {
    const prompt = `Bạn là một trợ lý học tiếng Anh chuyên nghiệp. Hãy cung cấp thông tin chi tiết về từ "${word}" theo cấu trúc sau (MỖI PHẦN PHẢI XUỐNG DÒNG RIÊNG):

**Phát âm (IPA)**: [Cung cấp phiên âm IPA]

**Loại từ**: [Danh từ/Động từ/Tính từ/...]

**Độ phổ biến**: [⭐⭐⭐⭐⭐ Cực kỳ phổ biến / ⭐⭐⭐⭐ Rất phổ biến / ⭐⭐⭐ Phổ biến / ⭐⭐ Ít gặp / ⭐ Hiếm gặp]

**Register**: [📝 Formal (trang trọng) / 💬 Informal (thông thường) / 🔄 Both (cả hai)]

**Các dạng từ loại** (Word Family):
- Danh từ (Noun): [từ] - [nghĩa]
- Động từ (Verb): [từ] - [nghĩa]
- Tính từ (Adjective): [từ] - [nghĩa]
- Trạng từ (Adverb): [từ] - [nghĩa]
(Chỉ liệt kê các dạng có liên quan, bỏ qua dạng không tồn tại)

**Nghĩa tiếng Việt**:
1. [Nghĩa 1]
   💡 Ví dụ: [Câu tiếng Anh] → [Dịch tiếng Việt]

2. [Nghĩa 2] (nếu có nhiều nghĩa)
   💡 Ví dụ: [Câu tiếng Anh] → [Dịch tiếng Việt]

**Từ đồng nghĩa** (Synonyms):
- [Từ 1]: [Nghĩa/Ghi chú khác biệt nếu có]
- [Từ 2]: [Nghĩa/Ghi chú khác biệt nếu có]

**Từ trái nghĩa** (Antonyms):
- [Từ 1]: [Nghĩa]
- [Từ 2]: [Nghĩa] (nếu có)

**Nguồn gốc từ** (Etymology):
[Giải thích ngắn gọn nguồn gốc của từ, từ ngôn ngữ nào, có ý nghĩa gốc như thế nào]

**Cách dùng thông dụng**:

1. [Cách dùng 1 - Ngữ cảnh/Tình huống]
   💡 Ví dụ: [Câu tiếng Anh] → [Dịch tiếng Việt]

2. [Cách dùng 2 - Ngữ cảnh/Tình huống] (nếu có)
   💡 Ví dụ: [Câu tiếng Anh] → [Dịch tiếng Việt]

**Các cụm từ phổ biến** (Collocations):
- [Cụm từ 1]: [Nghĩa]
  💡 Ví dụ: [Câu ngắn minh họa]
  
- [Cụm từ 2]: [Nghĩa]
  💡 Ví dụ: [Câu ngắn minh họa]
  
- [Cụm từ 3]: [Nghĩa]
  💡 Ví dụ: [Câu ngắn minh họa]

**Mẹo ghi nhớ** (Mnemonic):
[Cung cấp 1-2 kỹ thuật ghi nhớ thông minh bằng cách liên tưởng với từ tiếng Việt, câu chuyện, hoặc hình ảnh dễ nhớ]

**Lưu ý**: [Thông tin bổ sung, các lỗi thường gặp, tips sử dụng]

LƯU Ý QUAN TRỌNG: 
- Đảm bảo MỖI nghĩa, MỖI cách dùng, MỖI cụm từ đều có ví dụ minh họa cụ thể
- Mỗi section phải có dòng trống phía trên (xuống 2 dòng)
- "Loại từ", "Độ phổ biến", "Register" phải mỗi cái một dòng riêng
- Trả lời bằng tiếng Việt, rõ ràng và dễ hiểu
- Sử dụng emoji để dễ đọc hơn`;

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
            // Save working URL for future use
            localStorage.setItem(WORKING_URL_STORAGE, url);
            return result;
        } catch (error) {
            lastError = error;
            console.log(`URL ${url} failed:`, error.message);
        }
    }
    
    // If all URLs failed, throw the last error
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
            throw new Error(`API key không hợp lệ hoặc sai định dạng: ${errorData.error?.message || ''}`);
        } else if (response.status === 403) {
            throw new Error('API key không có quyền truy cập. Vui lòng kiểm tra lại API key.');
        } else if (response.status === 404) {
            throw new Error('Model không tồn tại (404)');
        } else if (response.status === 429) {
            throw new Error('Đã vượt quá giới hạn API. Vui lòng thử lại sau.');
        } else {
            throw new Error(`Lỗi API: ${response.status}`);
        }
    }
    
    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error('Không nhận được kết quả từ API');
    }
    
    return data.candidates[0].content.parts[0].text;
}

// Display Result
function displayResult(word, result) {
    hideAllSections();
    
    // Extract pronunciation from result
    const pronunciationMatch = result.match(/\*\*Phát âm.*?\*\*:?\s*\[?([^\]\n]+)\]?/i);
    currentPronunciation = pronunciationMatch ? pronunciationMatch[1].trim() : '';
    
    resultWord.textContent = word;
    pronunciation.textContent = currentPronunciation || 'Đang cập nhật...';
    
    // Format the result content
    const formattedResult = formatResult(result);
    resultContent.innerHTML = formattedResult;
    
    resultSection.style.display = 'block';
    
    // Clear input
    wordInput.value = '';
}

// Format result with better HTML
function formatResult(text) {
    // Remove the pronunciation line as we display it separately
    text = text.replace(/\*\*Phát âm.*?\*\*:?\s*\[?[^\]\n]+\]?\n*/i, '');
    
    // Add line breaks after specific fields to ensure they're on separate lines
    text = text.replace(/(\*\*Loại từ\*\*:[^\n]+)/gi, '$1\n\n');
    text = text.replace(/(\*\*Độ phổ biến\*\*:[^\n]+)/gi, '$1\n\n');
    text = text.replace(/(\*\*Register\*\*:[^\n]+)/gi, '$1\n\n');
    
    // Ensure section headers have proper spacing
    text = text.replace(/(\*\*[^*]+\*\*:?\s*(?:\([^)]+\))?)\n(?!\n)/g, '$1\n\n');
    
    // Convert markdown-style bold to HTML with styling
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong style="color: #667eea; display: block; margin-top: 20px; margin-bottom: 8px; font-size: 1.1rem;">$1</strong>');
    
    // Convert lines starting with numbers to ordered list items
    text = text.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');
    
    // Convert lines starting with - or • to unordered list items
    text = text.replace(/^[-•]\s+(.+)$/gm, '<li>$1</li>');
    
    // Wrap consecutive <li> in <ul> or <ol>
    text = text.replace(/(<li>.*?<\/li>\s*)+/g, (match) => {
        return '<ul style="margin-left: 20px; margin-bottom: 12px;">' + match + '</ul>';
    });
    
    // Convert double line breaks to paragraphs
    text = text.split('\n\n').map(para => {
        if (!para.trim()) return '';
        if (para.includes('<ul>') || para.includes('<strong>') || para.includes('<li>')) return para;
        return '<p style="margin-bottom: 10px; line-height: 1.7;">' + para.trim() + '</p>';
    }).join('');
    
    // Convert single line breaks to <br>
    text = text.replace(/\n/g, '<br>');
    
    return text;
}

// Pronounce word using Web Speech API
function pronounceWord() {
    if (!currentWord) return;
    
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(currentWord);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        window.speechSynthesis.cancel(); // Cancel any ongoing speech
        window.speechSynthesis.speak(utterance);
    } else {
        alert('Trình duyệt không hỗ trợ phát âm');
    }
}

// Save to history
function saveToHistory(word, result) {
    const history = getHistory();
    
    // Check if word already exists, remove it to add new one at the top
    const existingIndex = history.findIndex(item => item.word.toLowerCase() === word.toLowerCase());
    if (existingIndex !== -1) {
        history.splice(existingIndex, 1);
    }
    
    // Extract pronunciation
    const pronunciationMatch = result.match(/\*\*Phát âm.*?\*\*:?\s*\[?([^\]\n]+)\]?/i);
    const pronunciationText = pronunciationMatch ? pronunciationMatch[1].trim() : '';
    
    // Extract first meaning for preview
    const meaningMatch = result.match(/\*\*Nghĩa.*?\*\*:?\s*\n\s*(?:1\.\s*)?([^\n]+)/i);
    const preview = meaningMatch ? meaningMatch[1].trim() : result.substring(0, 100);
    
    const historyItem = {
        word: word,
        pronunciation: pronunciationText,
        result: result,
        preview: preview,
        timestamp: new Date().toISOString()
    };
    
    history.unshift(historyItem); // Add to beginning
    
    // Keep only last 100 words
    if (history.length > 100) {
        history.pop();
    }
    
    localStorage.setItem(HISTORY_STORAGE, JSON.stringify(history));
}

// Get history
function getHistory() {
    const history = localStorage.getItem(HISTORY_STORAGE);
    return history ? JSON.parse(history) : [];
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
