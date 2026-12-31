// Vụ án DS-2026-001: CĂN PHÒNG KHÓA KÍN (hư cấu)
// banAnh: ảnh chụp bản gốc của tài liệu. Có banAnh thì bấm hồ sơ sẽ ghim thẻ ảnh lên bảng (bấm thẻ để phóng to).

// ========================================================
//   DỮ LIỆU VỤ ÁN
//   Hàm D: tạo nhanh một tài liệu; mỗi phần tử trong noiDung được bọc thành một đoạn <p>
// ========================================================
const D = (ten, thongTin, noiDung, anh, loai = 'document', moTa = '', banAnh = '') => ({ ten, thongTin, noiDung: noiDung.map(x => `<p>${x}</p>`).join(''), anh, loai, moTa, banAnh });
// ▸ Ảnh minh họa dùng chung (link Unsplash), gọi bằng img.tên
const img = {
  scene: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900&q=85',
  report: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=900&q=85',
  camera: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=900&q=85',
  phone: 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?w=900&q=85',
  call: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=85',
  finance: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=900&q=85',
  email: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&q=85'
};


// ========================================================
//   HỒ SƠ: 6 nhóm (HS-01 → HS-06), mỗi nhóm có danh sách tài liệu
// ========================================================
const HO_SO = [
  // ▸ --- HS-01: Hiện trường ---
  { ma:'HS-01', ten:'Hiện trường & khám nghiệm', taiLieu:[
    D('Biên bản khám nghiệm hiện trường','Phòng làm việc tầng hai · 22:35 ngày 10/12/2026',[
    ],img.scene,'scene','Ảnh hiện trường phòng làm việc','img/bien-ban-kham-nghiem.jpg')
  ]},
  // ▸ --- HS-02: Camera an ninh ---
  { ma:'HS-02', ten:'Camera an ninh', taiLieu:[
    D('Trích xuất camera','Dữ liệu camera · 10/12/2026',[
    ],img.camera,'camera','Khung hình camera hành lang','img/camera.jpg'),
  ]},
  // ▸ --- HS-03: Tin nhắn và cuộc gọi ---
  { ma:'HS-03', ten:'Điện thoại & cuộc gọi', taiLieu:[
    D('Tin nhắn SMS của nạn nhân','Điện thoại Trần Minh Khải · Trích xuất giả lập',[
    ],img.phone,'phone','Ảnh trích xuất tin nhắn','img/tin-nhan.jpg'),
    D('Nhật ký cuộc gọi','Tổng hợp dữ liệu 5 điện thoại · 10/12/2026',[
    ],img.call,'call','Bảng nhật ký cuộc gọi','img/nhat-ky-cuoc-goi.jpg')
  ]},
  // ▸ --- HS-04: Tài chính công ty ---
  { ma:'HS-04', ten:'Tài chính công ty', taiLieu:[
    D('Báo cáo kiểm toán nội bộ','Công ty đầu tư Khải Minh · Bản trích xuất',[
    ],img.finance,'finance','Bảng kiểm toán 18 tỷ đồng','img/kiem-toan.jpg')
  ]},
  // ▸ --- HS-05: Lời khai của 5 nghi phạm ---
  { ma:'HS-05', ten:'Lời khai nghi phạm', taiLieu:[
    D('Lời khai Nguyễn Hoàng Duy','Lấy lời khai · 23:40 ngày 10/12/2026',[
    ],'img/duy.jpg','statement','Chân dung và biên bản lời khai Duy','img/duy.jpg'),
    D('Lời khai Lê Ngọc Mai','Lấy lời khai · 00:15 ngày 11/12/2026',[
    ],'img/mai.jpg','statement','Chân dung và biên bản lời khai Mai','img/mai.jpg'),
    D('Lời khai Phạm Quốc Huy','Lấy lời khai · 00:50 ngày 11/12/2026',[
    ],'img/huy.jpg','statement','Chân dung và biên bản lời khai Huy','img/huy.jpg'),
    D('Lời khai Trần Minh Hà','Lấy lời khai · 14:35 ngày 11/12/2026',[
    ],'img/ha.jpg','statement','Chân dung và biên bản lời khai Hải','img/ha.jpg'),
    D('Lời khai Vũ Văn Thành','Lấy lời khai · 01:55 ngày 11/12/2026',[
    ],'img/thanh.jpg','statement','Chân dung và biên bản lời khai Thành','img/thanh.jpg')
  ]},
  // ▸ --- HS-06: Email và tài liệu bí mật ---
  { ma:'HS-06', ten:'Email & tài liệu bí mật', taiLieu:[
    D('Email nháp chưa gửi','Máy tính nạn nhân · Tạo 20:34, sửa lần cuối 21:14',[
    ],img.email,'email','Ảnh email nháp trên máy tính','img/email-nhap.jpg'),
  ]}
];


// ========================================================
//   MANH MỐI: mỗi mục gồm nguồn (nguon) và nội dung (noiDung)
// ========================================================
const MANH_MOI = {
  time1:{nguon:'Camera C01',noiDung:'Mai rời khu vực lúc 20:28, sớm hơn mốc 20:40 trong lời khai.'},
  time2:{nguon:'Camera C01',noiDung:'Duy xuất hiện ở hành lang lúc 20:40.'},
  time3:{nguon:'Camera C01',noiDung:'Huy xuất hiện gần cầu thang lúc 21:05.'},
  blackout:{nguon:'Camera C03',noiDung:'Camera cổng mất tín hiệu từ 21:30 đến 21:34.'},
  call:{nguon:'Nhật ký cuộc gọi',noiDung:'Số lạ gọi điện thoại nạn nhân lúc 21:08 trong 11 giây.'},
  sms:{nguon:'Tin nhắn',noiDung:'Người gửi số lạ nhắn “Đừng tin người đang đứng về phía ông.”'},
  money:{nguon:'Kiểm toán',noiDung:'Bốn giao dịch bất thường có tổng giá trị 18 tỷ đồng.'},
  email:{nguon:'Email nháp',noiDung:'Nạn nhân nhắc đến chữ ký giả và chiếc hộp màu xanh trong thư viện.'},
  clock:{nguon:'Hiện trường',noiDung:'Đồng hồ dừng ở 21:17 nhưng chưa thể coi là giờ tử vong.'},
  statement:{nguon:'Lời khai',noiDung:'Nhiều mốc thời gian trong lời khai cần đối chiếu với dữ liệu độc lập.'}
};


// ========================================================
//   NHÂN VẬT: id, vị trí x/y (trên bảng), tên, vai trò, ảnh
// ========================================================
const NHAN_VAT = [
  {id:'duy',x:45,y:70,ten:'Nguyễn Hoàng Duy',vaiTro:'Phó giám đốc · 42 tuổi',anh:'https://images.openai.com/static-rsc-4/mf5xauoO09r3YTT4M4Y9SDtcFEDhcn7jeid_E7HD4YBq2lId0SmXoO-UdKYPBN2nBJXB8wG65xrfvobmnY9fju6TF9qZwxwobFgHefUeRLq9fQsT-PlFmLEzGMiN4uIFxNUl1Wh_GCVkuoKiY1VK9dRTdW8gxj0bChUtpRgEyH34eXtAeuEotWeqHlvDyTNN?purpose=fullsize'},
  {id:'mai',x:205,y:70,ten:'Lê Ngọc Mai',vaiTro:'Kế toán trưởng · 36 tuổi',anh:'https://images.openai.com/static-rsc-4/mcn39Lql_6LUBOfNWEY1_acDVW8m6RDonDPbmJub4ZKVp4oMtyuSg7t9fa0kn8W1LQdZOYLHoNcrnsdhhXZA0c8TuaBfzfXgpt0UgN4pN6mFcSrJBrKl20Q4CudVHH7sh15TOtqRue8-U6NOFVCSR17gm9S-SCTUcaI0VZ8mvtql0tNaTWGu-rge26FAvaf8?purpose=fullsize'},
  {id:'huy',x:365,y:70,ten:'Phạm Quốc Huy',vaiTro:'Trợ lý riêng · 29 tuổi',anh:'https://images.openai.com/static-rsc-4/GahVfYC07YCpOlayGP1F6pyztpVxicZ5h8Odx9wHU2P606dMqfllqO2ZkHPBRBeyM44yDZKP1neIwoQeDmhkDEByWxaXijWcBhDF9yuBdnWtT8D8fLcj2jVN9d5Qz4wl9tkal45ijdIgFDwaOCC110STFDZ7bWXMCD2IFRu-5WwlwMWomF5IgH75Rd5Tx5v8?purpose=fullsize'},
  {id:'ha',x:125,y:270,ten:'Trần Minh Hà',vaiTro:'Em gái nạn nhân · 32 tuổi',anh:'https://images.openai.com/static-rsc-4/2qKC0jeCqlt9PYnFHqz7cfyurWcGSf8G21QLwxKLu2MVqpXUb0pWYAjvrB86IYpUPF0LkfJvoVWKPq5Aef4lMNJCV9zjrLmSvlIavdTlpVMm-iP5dXlGUdOIjh4eQaFaDOQEHhMVh1Z2u6MwEJofZ_FOR-rNGJgEV4eqDefcNfhYKKZ7c4fjF8VpSIUqtqIu?purpose=fullsize'},
  {id:'thanh',x:315,y:270,ten:'Vũ Văn Thành',vaiTro:'Quản gia · 57 tuổi',anh:'https://images.openai.com/static-rsc-4/vgSCGi-xR0RUEJYsf7l2BEZESL6CVem1Z6XuIkd3S5n92030_aH3DtkMyZOgrQiLKWyABb5L2AUiXkFxeYgXOvV4wHneRuDuiJv1X5j9mFqJvm8_XfOupSu2sVav7jM4R3zBL26PnKFtMIOKvzgDSvcDkG7u9eyo6TAjYPCKl204VQta6hUBuJysfIc4x76w?purpose=fullsize'}
];


// ========================================================
//   CÁC CHẶNG CHƠI
//   nhiemVu: nhiệm vụ | cauHoi: câu hỏi | luaChon: các đáp án
//   dapAn: vị trí đáp án đúng (đếm từ 0) | then, can: mã manh mối và số lượng (play.js hiện KHÔNG dùng)
//   giaiThich: lời giải thích
// ========================================================
const CHANG = [
  {nhiemVu:'Phân tích hiện trường và xác định những mốc thời gian đáng ngờ.',cauHoi:'Chi tiết nào cần được xem là mâu thuẫn trực tiếp cần xác minh đầu tiên?',luaChon:['Đồng hồ dừng ở 21:17','Mai khai rời phòng khoảng 20:40 nhưng camera ghi 20:28','Có 18 tỷ đồng giao dịch bất thường','Nạn nhân có một email nháp'],dapAn:1,then:['time1','statement'],can:1,giaiThich:'Mốc camera và lời khai không khớp; đây là điểm cần xác minh, nhưng không tự nó chứng minh ai phạm tội.'},
  {nhiemVu:'Đối chiếu dữ liệu điện thoại, camera và tài liệu tài chính.',cauHoi:'Kết luận nào hợp lý nhất về camera mất tín hiệu?',luaChon:['Chắc chắn có người phá camera','Chứng minh một nghi phạm đã rời biệt thự','Đây là khoảng trống dữ liệu cần kiểm tra thêm, chưa xác định nguyên nhân','Chứng minh thời điểm tử vong'],dapAn:2,then:['blackout','call','time3'],can:2,giaiThich:'Mất tín hiệu tạo ra khoảng trống cần điều tra. Không thể tự suy ra ai gây ra sự cố hoặc dùng nó làm bằng chứng kết tội.'},
  {nhiemVu:'Tổng hợp toàn bộ chứng cứ và đưa ra kết luận có căn cứ.',cauHoi:'Đâu là nguyên tắc quan trọng nhất trước khi xác định người chịu trách nhiệm?',luaChon:['Chọn người có động cơ mạnh nhất','Chọn người nói dối nhiều nhất','Đối chiếu động cơ, cơ hội, dữ liệu độc lập và kết quả giám định','Dựa vào một chứng cứ đơn lẻ'],dapAn:2,then:['money','email','call','time1','blackout'],can:3,giaiThich:'Một kết luận đáng tin phải giải thích được các chứng cứ độc lập và những mâu thuẫn còn tồn tại. Hồ sơ này cố ý chưa cung cấp kết luận cuối cùng về hung thủ.'}
];
// ▸ Câu gợi ý cho người chơi
const GOI_Y = 'Đừng đồng nhất động cơ với hành vi. Hãy tìm mốc thời gian được xác nhận bởi nhiều nguồn độc lập.';