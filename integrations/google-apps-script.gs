/**
 * Nhận đơn từ landing page "Giáo trình Hán ngữ phiên bản 3" và ghi vào Google Sheet.
 *
 * Cài đặt (xem thêm README):
 * 1. Tạo một Google Sheet mới.
 * 2. Tiện ích mở rộng → Apps Script → xoá code mẫu, dán toàn bộ file này → Lưu.
 * 3. Deploy → New deployment → chọn loại "Web app".
 *    Execute as: Me · Who has access: Anyone → Deploy → cấp quyền.
 * 4. Copy "Web app URL" (dạng https://script.google.com/macros/s/…/exec)
 *    rồi dán vào CONFIG.formEndpoint trong js/main.js.
 * Mỗi lần sửa code: Deploy → Manage deployments → Edit → Version: New version (URL giữ nguyên).
 */
const SHEET = 'Don hang';
const COLS = ['submitted_at','name','phone','address','ward','state','san_pham_combo','total_estimate','message','utm_source','utm_medium','utm_campaign','utm_content','utm_term','referrer','page_url','user_agent'];

function doPost(e){
  const lock = LockService.getScriptLock(); lock.tryLock(10000);
  try{
    const p = e.parameter || {};
    if (p.website) return out({ok:true}); // honeypot
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
    if (sh.getLastRow() === 0) sh.appendRow(COLS);
    // Thêm dấu ' trước số điện thoại để Sheet không bỏ số 0 ở đầu
    sh.appendRow(COLS.map(c => c === 'phone' ? "'" + (p.phone||'') : (p[c] || '')));
    return out({ok:true});
  } catch(err){ return out({ok:false, error:String(err)}); }
  finally { lock.releaseLock(); }
}

function out(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
