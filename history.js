// DOM Elements
const totalWords = document.getElementById('totalWords');
const searchHistory = document.getElementById('searchHistory');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const emptyState = document.getElementById('emptyState');
const historyList = document.getElementById('historyList');

let allHistory = [];
let filteredHistory = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    
    // Event listeners
    searchHistory.addEventListener('input', filterHistory);
    clearHistoryBtn.addEventListener('click', confirmClearHistory);
});

// Load history from API
async function loadHistory() {
    try {
        const response = await fetch('/api/history');
        allHistory = await response.json();
    } catch (error) {
        console.error('Lỗi tải lịch sử:', error);
        allHistory = [];
    }
    filteredHistory = [...allHistory];
    displayHistory();
}

// Display history
function displayHistory() {
    // Update stats
    totalWords.innerHTML = `<strong>${allHistory.length}</strong> từ đã tra`;
    
    // Show empty state if no history
    if (filteredHistory.length === 0) {
        historyList.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    // Hide empty state and show list
    emptyState.style.display = 'none';
    historyList.style.display = 'grid';
    
    // Clear and rebuild list
    historyList.innerHTML = '';
    
    filteredHistory.forEach((item, index) => {
        const historyItem = createHistoryItem(item, index);
        historyList.appendChild(historyItem);
    });
}

// Create history item element
function createHistoryItem(item, index) {
    const div = document.createElement('div');
    div.className = 'history-item';
    
    const date = new Date(item.timestamp);
    const formattedDate = formatDate(date);
    
    div.innerHTML = `
        <div class="history-item-header">
            <div class="history-word">${item.word}</div>
            <div class="history-date">${formattedDate}</div>
        </div>
        ${item.pronunciation ? `<div class="history-pronunciation">${item.pronunciation}</div>` : ''}
        <div class="history-preview">${item.preview}</div>
        <div class="history-actions">
            <button class="btn-small btn-view" onclick="viewWord(${index})">
                👁️ Xem chi tiết
            </button>
            <button class="btn-small btn-delete" onclick="deleteWord(${index})">
                🗑️ Xóa
            </button>
        </div>
    `;
    
    return div;
}

// Format date
function formatDate(date) {
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (seconds < 60) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

// Filter history based on search
function filterHistory() {
    const searchTerm = searchHistory.value.toLowerCase().trim();
    
    if (!searchTerm) {
        filteredHistory = [...allHistory];
    } else {
        filteredHistory = allHistory.filter(item => 
            item.word.toLowerCase().includes(searchTerm) ||
            item.preview.toLowerCase().includes(searchTerm)
        );
    }
    
    displayHistory();
}

// View word details
function viewWord(index) {
    const item = filteredHistory[index];
    if (!item) return;
    
    // Create modal to show full details
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        z-index: 1000;
        animation: fadeIn 0.3s ease;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: white;
        padding: 40px;
        border-radius: 16px;
        max-width: 800px;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
        animation: fadeInUp 0.3s ease;
    `;
    
    // Close button
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = `
        position: absolute;
        top: 15px;
        right: 15px;
        background: #f3f4f6;
        border: none;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        font-size: 1.5rem;
        cursor: pointer;
        transition: all 0.3s ease;
    `;
    closeBtn.onmouseover = () => {
        closeBtn.style.background = '#e5e7eb';
        closeBtn.style.transform = 'rotate(90deg)';
    };
    closeBtn.onmouseout = () => {
        closeBtn.style.background = '#f3f4f6';
        closeBtn.style.transform = 'rotate(0deg)';
    };
    closeBtn.onclick = () => document.body.removeChild(modal);
    
    // Content
    const content = document.createElement('div');
    content.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 2px solid #f3f4f6;">
            <h2 style="color: #667eea; font-size: 2rem; font-weight: 700; margin: 0;">${item.word}</h2>
            <button onclick="pronounceWord('${item.word}')" style="background: #f3f4f6; border: none; width: 50px; height: 50px; border-radius: 50%; font-size: 1.5rem; cursor: pointer; transition: all 0.3s ease;" onmouseover="this.style.background='#667eea'; this.style.transform='scale(1.1)';" onmouseout="this.style.background='#f3f4f6'; this.style.transform='scale(1)';" title="Phát âm">
                🔊
            </button>
        </div>
        ${item.pronunciation ? `<div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 12px 20px; border-radius: 12px; font-size: 1.1rem; font-weight: 600; margin-bottom: 20px; display: inline-block;">${item.pronunciation}</div>` : ''}
        <div style="line-height: 1.8; color: #1f2937;">
            ${formatResultForDisplay(item.result)}
        </div>
    `;
    
    modalContent.appendChild(closeBtn);
    modalContent.appendChild(content);
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // Close on background click
    modal.onclick = (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    };
}

// Format result for display
function formatResultForDisplay(text) {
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
    
    // Wrap consecutive <li> in <ul>
    text = text.replace(/(<li>.*?<\/li>\s*)+/g, (match) => {
        return '<ul style="margin-left: 25px; margin-bottom: 15px;">' + match + '</ul>';
    });
    
    // Convert double line breaks to paragraphs
    text = text.split('\n\n').map(para => {
        if (!para.trim()) return '';
        if (para.includes('<ul>') || para.includes('<strong>') || para.includes('<li>')) return para;
        return '<p style="margin-bottom: 12px; line-height: 1.7;">' + para.trim() + '</p>';
    }).join('');
    
    // Convert single line breaks to <br>
    text = text.replace(/\n/g, '<br>');
    
    return text;
}

// Pronounce word
function pronounceWord(word) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
    } else {
        alert('Trình duyệt không hỗ trợ phát âm');
    }
}

// Delete word
async function deleteWord(index) {
    const item = filteredHistory[index];
    if (!item) return;
    
    if (confirm(`Bạn có chắc muốn xóa từ "${item.word}"?`)) {
        try {
            await fetch(`/api/history/${encodeURIComponent(item.word)}`, {
                method: 'DELETE'
            });
        } catch (error) {
            console.error('Lỗi xóa từ:', error);
        }
        await loadHistory();
        if (searchHistory.value.trim()) filterHistory();
    }
}

// Clear all history
async function confirmClearHistory() {
    if (allHistory.length === 0) {
        alert('Lịch sử đã trống');
        return;
    }
    
    if (confirm(`Bạn có chắc muốn xóa toàn bộ ${allHistory.length} từ trong lịch sử?`)) {
        try {
            await fetch('/api/history', { method: 'DELETE' });
        } catch (error) {
            console.error('Lỗi xóa lịch sử:', error);
        }
        allHistory = [];
        filteredHistory = [];
        searchHistory.value = '';
        displayHistory();
        alert('✅ Đã xóa toàn bộ lịch sử');
    }
}

// Expose functions called from dynamically generated onclick attributes
window.viewWord = viewWord;
window.deleteWord = deleteWord;
window.pronounceWord = pronounceWord;
window.loadHistory = loadHistory;
