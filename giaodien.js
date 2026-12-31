// File này điều khiển 2 màn hình:
//   Màn 1: đồng hồ và lời dẫn
//   Màn 2: cuộc gọi đến

// ========== 1. LẤY CÁC PHẦN TỬ TRÊN TRANG ==========
// Viết $('abc') thay cho document.getElementById('abc') cho ngắn
function $(id) {
  return document.getElementById(id);
}

const intro = $('intro');
const shift = $('shift');
const story = $('story');
const statusText = $('status');
const dialogBox = $('dialog');
const soundBtn = $('soundBtn');
const volume = $('volume');
const skipBtn = $('skipBtn');
const startBtn = $('startBtn');
const answerBtn = $('answerBtn');
const declineBtn = $('declineBtn');

// Đổi số 5 thành "05"
function twoDigits(number) {
  return String(number).padStart(2, '0');
}

// ========== 2. ĐỒNG HỒ ==========
// Đồng hồ trong game bắt đầu lúc 09:35
let gameMinutes = 9 * 60 + 35;

function updateClock() {
  gameMinutes = (gameMinutes + 1) % (24 * 60); // hết ngày thì quay về 0
  const hour = Math.floor(gameMinutes / 60);
  const minute = gameMinutes % 60;
  $('clock').innerHTML = twoDigits(hour) + '<span class="colon">:</span>' + twoDigits(minute);
}

setInterval(updateClock, 60000); // 60000 mili giây = 1 phút

// ========== 3. GÕ CHỮ LỜI DẪN ==========
const storyText = 'Bạn là điều tra viên trực ban.\nCả đêm không có gì.';
let storyLength = 0; // số chữ đã hiện
let storyTimer;

function typeStory() {
  story.textContent = storyText.slice(0, storyLength);

  if (storyLength >= storyText.length) {
    return; // đã gõ xong
  }

  // Vừa xuống dòng thì nghỉ lâu hơn
  let delay = 45;
  if (storyText[storyLength - 1] === '\n') {
    delay = 600;
  }

  storyTimer = setTimeout(function () {
    keyClick();
    storyLength = storyLength + 1;
    typeStory();
  }, delay);
}

setTimeout(typeStory, 500);

// ========== 4. ÂM THANH (tạo bằng code, không cần file mp3) ==========
let soundOn = false;
let audio; // "máy tạo âm thanh" của trình duyệt
let mainVolume; // núm âm lượng chung
let noise; // tiếng xè xè, dùng làm nguyên liệu
let tickTimer;

// Chuẩn bị âm thanh, chỉ chạy 1 lần
function setupAudio() {
  audio = new (window.AudioContext || window.webkitAudioContext)();

  mainVolume = audio.createGain();
  mainVolume.gain.value = 0;
  mainVolume.connect(audio.destination);

  // Tạo 2 giây tiếng nhiễu ngẫu nhiên
  noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  // Tiếng quạt trần: lấy tiếng nhiễu, chỉ giữ âm trầm, phát lặp lại
  const fan = audio.createBufferSource();
  fan.buffer = noise;
  fan.loop = true;

  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;

  const fanVolume = audio.createGain();
  fanVolume.gain.value = 0.18;

  fan.connect(filter);
  filter.connect(fanVolume);
  fanVolume.connect(mainVolume);
  fan.start();
}

// Một tiếng "tách" ngắn
// frequency: độ cao, loudness: độ to, length: số giây
function playClick(frequency, loudness, length) {
  if (!soundOn) {
    return;
  }

  const source = audio.createBufferSource();
  source.buffer = noise;

  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = 6;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(loudness, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length); // nhỏ dần

  source.connect(filter);
  filter.connect(gain);
  gain.connect(mainVolume);
  source.start(0, Math.random(), length);
}

// Tiếng gõ phím
function keyClick() {
  playClick(1800 + Math.random() * 600, 0.5, 0.04);
}

// Tiếng kim đồng hồ
function clockTick() {
  playClick(3200, 0.25, 0.03);
}

function applyVolume() {
  if (!audio) {
    return;
  }

  let level = 0;
  if (soundOn) {
    level = volume.value / 100;
  }
  mainVolume.gain.setTargetAtTime(level, audio.currentTime, 0.1);
}

function toggleSound() {
  if (!audio) {
    setupAudio();
  }
  audio.resume();

  soundOn = !soundOn; // đang tắt thì bật, đang bật thì tắt
  soundBtn.setAttribute('aria-pressed', soundOn);
  clearInterval(tickTimer);

  if (soundOn) {
    soundBtn.textContent = 'ÂM THANH: BẬT';
    tickTimer = setInterval(clockTick, 1000);
  } else {
    soundBtn.textContent = 'ÂM THANH: TẮT';
  }
  applyVolume();
}

// ========== 5. CHUYỂN TỪ MÀN 1 SANG MÀN 2 ==========
let entering = false; // để không chuyển 2 lần

function enterShift() {
  if (entering) {
    return;
  }
  entering = true;

  // Hiện hết lời dẫn
  clearTimeout(storyTimer);
  story.textContent = storyText;

  intro.classList.add('leaving'); // màn 1 mờ dần

  setTimeout(function () {
    intro.hidden = true;
    shift.hidden = false;
    startRinging();
  }, 900);
}

// ========== 6. CHUÔNG ĐIỆN THOẠI ==========
let ringTimer;
let retryTimer;
let ringCount = 0;

// Một tiếng "ting" rất ngắn, bắt đầu vào thời điểm time
function playTone(frequency, time) {
  const tone = audio.createOscillator();
  tone.frequency.value = frequency;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.12, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.038);

  tone.connect(gain);
  gain.connect(mainVolume);
  tone.start(time);
  tone.stop(time + 0.04);
}

// "Reng reng": 2 hồi, mỗi hồi 10 nhịp
function playBell() {
  if (!soundOn) {
    return;
  }

  for (let burst = 0; burst < 2; burst++) {
    for (let i = 0; i < 10; i++) {
      const time = audio.currentTime + burst * 0.6 + i * 0.04;
      playTone(1150, time);
      playTone(1520, time);
    }
  }
}

function ring() {
  ringCount = ringCount + 1;
  statusText.textContent = 'MÁY NỘI BỘ · HỒI CHUÔNG ' + ringCount;
  playBell();
}

function startRinging() {
  clearInterval(ringTimer);
  shift.classList.add('ringing');
  ring();
  ringTimer = setInterval(ring, 3000); // 3 giây reng 1 lần
}

function stopRinging() {
  clearInterval(ringTimer);
  clearTimeout(retryTimer);
  shift.classList.remove('ringing');
}

// ========== 7. LỜI THOẠI ==========
const LINES = [
  { who: 'KHÔI', words: 'Alô. Thượng úy Khôi đây. Anh chị nghe rõ không? Tôi có một vụ việc mới cần tổ điều tra hỗ trợ.' },
  { who: 'KHÔI', words: 'Sáng nay, tại một căn biệt thự trên đường Trần Hưng Đạo, thành phố Đà Lạt, người ta phát hiện ông Trần Minh Khải nằm bất tỉnh trong phòng làm việc. Khi lực lượng chức năng đến nơi, ông ấy đã tử vong.' },
  { who: 'KHÔI', words: 'Tôi đã cho lập hồ sơ ban đầu và chuyển toàn bộ tài liệu về tổ. Anh chị kiểm tra kỹ lời khai, camera và những chứng cứ liên quan. Đừng vội kết luận khi chưa có đủ căn cứ.' },
  { who: 'BẠN', words: 'Rõ. Hồ sơ được chuyển đến, chúng tôi sẽ tiến hành kiểm tra ngay.' },
  { who: 'KHÔI', words: 'Tốt. Vụ này có thể phức tạp hơn chúng ta nghĩ. Có phát hiện gì bất thường thì báo cho tôi ngay. Hết.' }
];
let talkTimer;

// Tạo 1 dòng thoại trống, trả về chỗ để viết câu nói
function makeLine(who) {
  const line = document.createElement('p');
  if (who === 'BẠN') {
    line.className = 'me';
  }

  const name = document.createElement('b');
  name.textContent = who + ': ';
  const body = document.createElement('span');

  line.append(name, body);
  dialogBox.append(line);
  return body;
}

// Viết thử hết lời thoại, nếu bị tràn thì giảm cỡ chữ
function fitDialog() {
  dialogBox.style.fontSize = '';
  for (const line of LINES) {
    makeLine(line.who).textContent = line.words;
  }

  let size = parseFloat(getComputedStyle(dialogBox).fontSize);
  while (dialogBox.scrollHeight > dialogBox.clientHeight && size > 13) {
    size = size - 1;
    dialogBox.style.fontSize = size + 'px';
  }
  dialogBox.textContent = ''; // xóa bản viết thử
}

// Gõ câu thoại thứ lineNumber (đếm từ 0)
function speak(lineNumber) {
  if (lineNumber >= LINES.length) {
    answerBtn.style.visibility = 'visible'; // nói xong, hiện nút GÁC MÁY
    return;
  }

  const line = LINES[lineNumber];
  const body = makeLine(line.who);
  let length = 0;

  function typeLetter() {
    length = length + 1;
    body.textContent = line.words.slice(0, length);
    dialogBox.scrollTop = dialogBox.scrollHeight; // tự cuộn xuống

    if (length % 3 === 0) {
      keyClick();
    }

    if (length < line.words.length) {
      talkTimer = setTimeout(typeLetter, 12); // chữ tiếp theo
    } else {
      talkTimer = setTimeout(function () {
        speak(lineNumber + 1); // câu tiếp theo
      }, 350);
    }
  }

  typeLetter();
}

// ========== 8. NGHE MÁY, GÁC MÁY, TỪ CHỐI ==========
let inCall = false;
let callTimer;
let callSeconds = 0;

function showCallTime() {
  const minutes = Math.floor(callSeconds / 60);
  const seconds = callSeconds % 60;
  statusText.textContent = 'ĐANG NGHE MÁY · ' + twoDigits(minutes) + ':' + twoDigits(seconds);
}

function answer() {
  inCall = true;
  stopRinging();
  keyClick();

  answerBtn.textContent = 'GÁC MÁY';
  answerBtn.style.visibility = 'hidden';
  declineBtn.hidden = true;

  showCallTime();
  callTimer = setInterval(function () {
    callSeconds = callSeconds + 1;
    showCallTime();
  }, 1000);

  shift.classList.add('talking');
  dialogBox.hidden = false;
  fitDialog();
  speak(0);
}

function goToPlayPage() {
  location.assign('play.html');
}

function hangUp() {
  inCall = false;
  clearInterval(callTimer);
  clearTimeout(talkTimer);
  keyClick();
  answerBtn.hidden = true;
  statusText.textContent = 'ĐÃ GÁC MÁY';
  setTimeout(goToPlayPage, 900);
}

function decline() {
  stopRinging();
  statusText.textContent = 'ĐÃ TỪ CHỐI CUỘC GỌI';
  retryTimer = setTimeout(startRinging, 3000); // 3 giây sau gọi lại
}

// ========== 9. BẤM NÚT THÌ LÀM GÌ ==========
soundBtn.addEventListener('click', toggleSound);
volume.addEventListener('input', applyVolume);
startBtn.addEventListener('click', enterShift);
declineBtn.addEventListener('click', decline);

answerBtn.addEventListener('click', function () {
  if (inCall) {
    hangUp();
  } else {
    answer();
  }
});

skipBtn.addEventListener('click', function () {
  if (shift.hidden) {
    enterShift();
  } else {
    goToPlayPage();
  }
});