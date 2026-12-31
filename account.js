// Mục "Tài khoản" trên menu: hiện tên người dùng khi đã đăng nhập, kèm nút Đăng xuất.

// ========================================================
//   Chạy ngay khi nạp file
// ========================================================
(function () {
  const KEY = 'hsm_session';
  const link = document.getElementById('accLink');
  if (!link) return;

  // ▸ Đọc phiên đăng nhập; chưa đăng nhập thì dừng
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!s) return;

  // ▸ Đổi chữ "Tài khoản" thành tên người dùng
  link.textContent = '★ ' + s.name;
  link.href = '#top';
  link.title = 'Điều tra viên ' + s.name + ' · ' + s.code;

  // ▸ Tạo nút Đăng xuất: xóa phiên rồi về trang chủ
  const out = document.createElement('a');
  out.href = '#';
  out.className = 'acc out';
  out.textContent = 'Đăng xuất';
  out.addEventListener('click', e => {
    e.preventDefault();
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
    location.href = 'index.html';
  });
  link.after(out);
})();