// Tiện ích dùng chung cho các bài test
const DESKTOP = ['desktop-chrome', 'desktop-firefox', 'desktop-safari', 'edge'];

/** Ghi lại lỗi console, lỗi trang và phản hồi 4xx/5xx */
function watch(page) {
  const problems = [];
  page.on('console', m => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
  page.on('pageerror', e => problems.push('pageerror: ' + e.message));
  page.on('response', r => { if (r.status() >= 400) problems.push(r.status() + ' ' + r.url()); });
  return problems;
}

/** Cuộn hết trang để kích hoạt ảnh lazy, font và observer */
async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.max(300, innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise(r => setTimeout(r, 60));
    }
    scrollTo(0, 0);
    await document.fonts.ready;
  });
}

/** Chặn mọi request ra ngoài localhost (Drive, Maps, analytics) */
async function blockThirdParty(page) {
  await page.route(/^https?:\/\/(?!localhost)/, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>ok</body></html>' }));
}

// Các chuỗi nội dung bắt buộc ở Mục 8 (giữ nguyên văn)
const REQUIRED = [
  'Phiên bản hợp tác độc quyền cùng Đại học Ngôn ngữ Bắc Kinh',
  'Tìm hiểu thêm', 'MUA NGAY', 'ĐẶT MUA NGAY', 'ĐẶT NGAY',
  'Chi tiết bộ sách', 'Review', 'Ưu đãi',
  'Giới thiệu về bộ sách', 'Bộ sách này phù hợp với ai?',
  'Bộ sách phù hợp với người mới bắt đầu học tiếng Trung, sinh viên, người đi làm và những bạn đang chuẩn bị thi HSK, HSKK, thi chuyên Trung và thi THPTQG',
  'Giáo trình được biên soạn thành 3 tập:',
  'Tập 1 gồm 2 quyển thượng và hạ, mỗi quyển có 15 bài',
  'Tập 2 gồm 2 quyển thượng và hạ, mỗi quyển có 10 bài',
  'Tập 3 gồm 2 quyển thượng và hạ, mỗi quyển có 13 bài',
  'Nội dung của cuốn sách',
  'Bài khóa', 'Từ mới', 'Chú thích', 'Ngữ âm', 'Ngữ pháp', 'Bài tập và luyện viết', 'Video bài giảng', 'App luyện nghe',
  'Các đoạn hội thoại ngắn, câu từ đơn giản, xoay quanh những tình huống quen thuộc trong cuộc sống. Giúp người mới dễ làm quen với mẫu câu và học đến đâu ứng dụng giao tiếp đến đó.',
  'Mỗi cuốn sẽ có khoảng 1600 từ vựng mới được sắp xếp theo tần suất sử dụng cao, với mỗi từ vựng đều có pinyin, nghĩa Hán Việt, nghĩa tiếng Anh, nghĩa tiếng Việt',
  'Các từ mới trong từng bài được kết hợp chặt chẽ với câu và ngữ cảnh giúp người học hiểu sâu và sử dụng chính xác. Từ mới ở đây được phân loại theo từng chủ đề cụ thể, giúp bạn mở rộng vốn từ một cách có hệ thống',
  'Giải thích các khái niệm về ngữ âm, văn hóa, và bối cảnh ngôn ngữ Trung Quốc, giúp người học nắm bắt kiến thức ngôn ngữ và văn hóa đồng thời',
  'Hướng dẫn cách phát âm chuẩn của vận mẫu và ghép vần. Giúp chúng ta nhận diện và phân biệt các âm trong tiếng Hoa',
  'Các cấu trúc ngữ pháp được trình bày từ dễ đến khó, kèm giải thích và ví dụ minh họa cụ thể. Nhờ đó, người mới có thể hiểu cách dùng và vận dụng vào giao tiếp mà không cần học thuộc máy móc.',
  'Các bài tập đa dạng bao gồm luyện nói, hoàn thành câu, sửa lỗi sai, điền từ và bài đọc giúp củng cố kỹ năng ngôn ngữ, đồng thời rèn luyện trí nhớ và khả năng giao tiếp',
  'Phần tập viết để nhớ phần mặt chữ nhanh hơn',
  'Tặng kèm video hướng dẫn học theo Giáo trình Hán ngữ, giải thích kiến thức đơn giản và dễ hiểu. Giúp người mới tự học đúng trình tự, nắm chắc kiến thức và dễ dàng ôn tập ngay tại nhà.',
  'Giáo trình Hán ngữ phiên bản 3 đi kèm app luyện nghe chuyên biệt, giúp người học rèn phản xạ tiếng Trung mọi lúc mọi nơi. App cung cấp toàn bộ audio bài học và hội thoại chuẩn giọng bản xứ, hỗ trợ người học nghe đúng – phát âm chuẩn – ghi nhớ từ vựng nhanh hơn',
  'Xem trang thật trong sách', 'Trang minh họa',
  'Trải nghiệm đọc thử bộ sách',
  'Nhấp vào từng ô để trải nghiệm đọc thử Giáo trình Hán ngữ phiên bản 3 ngay nhé!',
  'Ảnh chụp sách thật',
  'Đặt sách ngay hôm nay để nhận được nhiều ưu đãi nhất!',
  'Mua càng nhiều, giảm giá càng sâu đến 20%',
  'Tặng kèm video bài giảng hướng dẫn học cho người mới bắt đầu',
  'Tặng kèm app luyện nghe chuẩn giọng người bản xứ',
  'Miễn phí vận chuyển toàn quốc cho mọi đơn hàng',
  'Được kiểm tra sách trước khi nhận và thanh toán',
  'Họ và Tên*', 'Số điện thoại*', 'Địa chỉ cụ thể*', 'Tỉnh/thành*', 'Phường/xã*',
  'Để lại lời nhắn cho chúng tôi (nếu có)',
  'Combo 6 cuốn giáo trình Hán Ngữ pb 3 + Miễn phí ship',
  'Combo 4 cuốn giáo trình Hán Ngữ (1,2,3,4) pb 3 + Miễn phí ship',
  'Combo 2 cuốn giáo trình Hán Ngữ 1&2 - Tập 1 pb 3',
  'Combo 2 cuốn giáo trình Hán Ngữ 3&4 - Tập 2 pb 3',
  'Combo 2 cuốn giáo trình Hán Ngữ 5&6 - Tập 3 pb 3',
  'Tạm tính', 'Cần hỗ trợ? Gọi 0986066630 hoặc 0395565628',
  'CÔNG TY CỔ PHẦN SÁCH MCBOOKS', 'HỖ TRỢ KHÁCH HÀNG',
  'Hotline: 0986066630 và 0395565628 (Hỗ trợ CSKH)', 'Email: cskh01@mcbooks.vn', 'LIÊN HỆ',
  'Trụ sở chính: Ô số E34, khu đấu giá 3ha, Phường Phú Diễn, Thành phố Hà Nội, Việt Nam',
  'Website: mcbooks.vn', 'Xem bản đồ', 'Mở Google Maps',
  'Trọn bộ 6 cuốn',
];

module.exports = { DESKTOP, watch, scrollThrough, blockThirdParty, REQUIRED };
