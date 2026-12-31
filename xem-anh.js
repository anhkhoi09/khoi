/*
 * xem-anh.js: ghim ảnh tài liệu lên bảng và mở hồ sơ bằng bàn phím
 * Phải nạp sau play.js vì ghi đè ghimAnh và moHoSo
 */

// ===== Bấm vào hồ sơ -> ghim ảnh tài liệu lên bảng; bấm vào thẻ -> xem ảnh to =====
// Nạp file này SAU tất cả các script khác trong play.html.
(() => {
  // ▸ Bảng chứng cứ
  const bang = document.getElementById('board');

  // Tìm chỗ trống trên bảng để thẻ mới không đè lên thẻ khác
  function choTrong() {
    const cacThe = [...bang.querySelectorAll('.card')];
    const RONG = 116,
      CAO = 150;
    for (let y = 26; y + 130 < bang.clientHeight; y += CAO / 3) {
      for (let x = bang.clientWidth - RONG; x >= 14; x -= RONG / 4) {
        // ▸ de = vị trí này có đè lên thẻ nào không
        const de = cacThe.some(
          (c) =>
            x < c.offsetLeft + c.offsetWidth + 18 &&
            x + 92 + 18 > c.offsetLeft &&
            y < c.offsetTop + c.offsetHeight + 22 &&
            y + 130 + 22 > c.offsetTop,
        );
        if (!de) return { x, y };
      }
    }
    // Bảng đã kín: xếp lệch nhau
    const n = cacThe.length;
    return {
      x: 20 + ((n * 57) % Math.max(1, bang.clientWidth - 140)),
      y: 40 + ((n * 41) % Math.max(1, bang.clientHeight - 220)),
    };
  }

  // Ghim tài liệu (i, j) thành thẻ nhỏ giống thẻ nghi phạm. Trả về true nếu vừa ghim mới.
  window.ghimAnh = function (i, j) {
    const id = 'doc' + i + '-' + j;
    if (the[id]) {
      the[id].el.style.zIndex = ++zTop;
      return false;
    }
    const t = HO_SO[i].taiLieu[j];
    if (!t.banAnh) return false;
    const p = choTrong();
    taoThe(id, 'doc imgcard the-ho-so', p.x, p.y, t.ten, '', 0, t.banAnh);
    the[id].el.querySelector('.name').title = t.ten;
    return true;
  };

  // ▸ Bản mới của moHoSo: luôn ghim ảnh, không mở cửa sổ chữ
  window.moHoSo = function (i) {
    if (!game.daXem.includes(i)) game.daXem.push(i);
    veTuHoSo();
    capNhatThongKe();
    const moi = HO_SO[i].taiLieu.filter((_, j) => ghimAnh(i, j)).length;
    thongBao(moi ? 'Đã ghim lên bảng. Bấm vào thẻ để xem to.' : 'Tài liệu đã có trên bảng.');
    if (matchMedia('(max-width: 900px)').matches) bang.scrollIntoView({ behavior: 'smooth' });
  };

  // Mở hồ sơ bằng bàn phím
  const tu = document.getElementById('folders');
  // ▸ tabIndex giúp dùng phím Tab; MutationObserver gắn lại khi tủ được vẽ lại
  const choPhim = () =>
    tu.querySelectorAll('.folder').forEach((f) => {
      f.tabIndex = 0;
      f.setAttribute('role', 'button');
    });
  new MutationObserver(choPhim).observe(tu, { childList: true });
  choPhim();
  tu.addEventListener('keydown', (e) => {
    const f = e.target.closest('.folder');
    if (f && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      moHoSo(Number(f.dataset.i));
    }
  });
})();