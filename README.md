# 📚 Voca Learning - Ứng dụng học từ vựng với AI

Ứng dụng tra từ và học từ vựng tiếng Anh thông minh sử dụng Google Gemini AI.

## ✨ Tính năng

### 🔍 Tra từ thông minh
- ✅ **Tra từ với AI Gemini** - Thông tin chi tiết và chính xác
- ✅ **Phát âm** bằng giọng nói (Text-to-Speech)
- ✅ **Thông tin đầy đủ**: 
  - Phiên âm IPA
  - Các dạng từ loại (Word Family)
  - Nghĩa tiếng Việt với ví dụ
  - Từ đồng nghĩa & trái nghĩa
  - Nguồn gốc từ (Etymology)
  - Cách dùng thông dụng
  - Các cụm từ phổ biến
  - Mẹo ghi nhớ
  - Độ phổ biến & Register

### ✍️ Grammar Checker (MỚI!)
- ✅ **Sửa lỗi ngữ pháp** tự động
- ✅ **Chỉ ra lỗi chi tiết** - Vị trí, loại lỗi, cách sửa
- ✅ **Giải thích bằng tiếng Việt** - Dễ hiểu, dễ học
- ✅ **So sánh trước/sau** - Highlight các lỗi
- ✅ **Copy văn bản đã sửa** - Tiện lợi

### 📖 Lịch sử tra cứu
- ✅ **Lưu tự động** - Không lo quên từ đã học
- ✅ **Tìm kiếm nhanh** - Tìm lại từ đã tra
- ✅ **Xem lại chi tiết** - Ôn tập bất cứ lúc nào

### 🎨 Giao diện
- ✅ **Thiết kế hiện đại** - Gradient đẹp mắt
- ✅ **Animations mượt mà** - Trải nghiệm tốt
- ✅ **Responsive** - Dùng được trên mobile
- ✅ **Không cần cài đặt** - Chạy trực tiếp trên trình duyệt

## 🚀 Cách sử dụng

### Bước 1: Lấy API Key miễn phí

1. Truy cập: https://aistudio.google.com/app/apikey
2. Đăng nhập bằng tài khoản Google
3. Nhấn "Create API Key"
4. Copy API key vừa tạo

### Bước 2: Chạy ứng dụng

1. Mở file `index.html` bằng trình duyệt (Chrome, Firefox, Edge...)
2. Nhập API key vào ô và nhấn "Lưu"
3. Bắt đầu tra từ!

**Lưu ý:** API key được lưu trong trình duyệt của bạn (LocalStorage), bảo mật và chỉ bạn truy cập được.

## 📖 Hướng dẫn chi tiết

### 🔍 Tra từ

1. Nhấn tab "🔍 Tra từ"
2. Nhập từ cần tra vào ô tìm kiếm
3. Nhấn "Tra từ" hoặc Enter
4. Xem kết quả với đầy đủ thông tin:
   - Phát âm (IPA) + Độ phổ biến
   - Các dạng từ loại (Word Family)
   - Nghĩa tiếng Việt (có ví dụ cho mỗi nghĩa)
   - Từ đồng nghĩa & trái nghĩa
   - Nguồn gốc từ
   - Cách dùng thông dụng (có ví dụ)
   - Các cụm từ phổ biến (có ví dụ)
   - Mẹo ghi nhớ

### ✍️ Grammar Checker

1. Nhấn tab "✍️ Grammar"
2. Nhập hoặc paste đoạn văn tiếng Anh cần kiểm tra
3. Nhấn "Kiểm tra ngữ pháp"
4. Xem kết quả:
   - **Bản đã sửa** - Văn bản hoàn chỉnh đã được sửa lỗi
   - **Chi tiết các lỗi** - Từng lỗi với:
     - Loại lỗi (Grammar, Spelling, Tense...)
     - Phần sai & phần đúng
     - Giải thích cách sửa bằng tiếng Việt
   - **So sánh** - Xem văn bản gốc vs đã sửa
5. Nhấn "📋 Copy" để copy văn bản đã sửa

### 🔊 Phát âm

- Nhấn nút 🔊 để nghe phát âm của từ
- Sử dụng công nghệ Text-to-Speech tích hợp sẵn trong trình duyệt

### 📖 Xem lịch sử

1. Nhấn tab "📖 Lịch sử"
2. Xem danh sách các từ đã tra
3. Nhấn "👁️ Xem chi tiết" để xem lại thông tin đầy đủ
4. Sử dụng ô tìm kiếm để lọc từ

### Xóa lịch sử

- Xóa từng từ: Nhấn nút "🗑️ Xóa" bên cạnh từ đó
- Xóa tất cả: Nhấn "🗑️ Xóa tất cả" ở trên cùng

## 🛠️ Công nghệ sử dụng

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **AI API**: Google Gemini Pro
- **Storage**: LocalStorage (lưu trong trình duyệt)
- **Speech**: Web Speech API

## 📱 Tương thích

- ✅ Chrome / Edge (khuyến nghị)
- ✅ Firefox
- ✅ Safari
- ✅ Responsive - Sử dụng được trên mobile

## 🔒 Bảo mật

- API key được lưu trong LocalStorage của trình duyệt
- Không có server backend, dữ liệu không bị lưu trên cloud
- Lịch sử tra từ chỉ lưu trên máy bạn
- **Lưu ý**: Vì gọi API trực tiếp từ frontend nên API key có thể bị lộ khi inspect code. Khuyến nghị:
  - Chỉ dùng cho mục đích cá nhân
  - Đặt quota limit trên Google Cloud Console
  - Không chia sẻ API key với người khác

## 📂 Cấu trúc dự án

```
voca-learning/
├── index.html      # Trang tra từ
├── grammar.html    # Trang Grammar Checker
├── history.html    # Trang lịch sử
├── style.css       # Styling
├── app.js          # Logic tra từ
├── grammar.js      # Logic Grammar Checker
├── history.js      # Logic lịch sử
└── README.md       # Tài liệu
```

## 💡 Tips

- **Tra từ thường xuyên** để xây dựng kho từ vựng
- **Xem lại lịch sử** để ôn tập những từ đã học
- **Sử dụng phát âm** để luyện phát âm chuẩn
- **Dùng Grammar Checker** để kiểm tra email, bài viết trước khi gửi
- **Học từ trong ngữ cảnh** - Chú ý các ví dụ câu
- **Ghi nhớ word family** để mở rộng vốn từ nhanh hơn
- API Gemini miễn phí có giới hạn request/ngày, sử dụng hợp lý

## 🐛 Báo lỗi

Nếu gặp lỗi:
1. Kiểm tra API key còn hoạt động
2. Kiểm tra kết nối internet
3. Thử refresh lại trang
4. Xóa cache trình duyệt

## 📝 License

MIT License - Sử dụng tự do cho mục đích cá nhân và học tập.

---

Made with ❤️ for learning • Powered by Google Gemini AI
