const form = document.querySelector('#guestbook-form');
const nameInput = document.querySelector('#name');
const passwordInput = document.querySelector('#password');
const messageInput = document.querySelector('#message');
const notice = document.querySelector('#notice');
const list = document.querySelector('#list');

function clearNotice() {
  notice.textContent = '';
}

if (form) {
  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const savedPassword = passwordInput.value.trim();
    let currentMessage = messageInput.value.trim();

    if (name === '') {
      notice.textContent = '닉네임을 입력하세요.';
      nameInput.focus();
      return;
    }

    if (!/^\d{4}$/.test(savedPassword)) {
      notice.textContent = '비밀번호는 숫자 4자리로 입력하세요.';
      passwordInput.focus();
      return;
    }

    if (currentMessage === '') {
      notice.textContent = '메시지를 입력하세요.';
      messageInput.focus();
      return;
    }

    clearNotice();

    const li = document.createElement('li');
    const author = document.createElement('strong');
    author.textContent = name;

    const content = document.createElement('span');
    content.textContent = `: ${currentMessage} `;

    // 수정 버튼
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = '수정';
    editBtn.className = 'small-btn';
    editBtn.addEventListener('click', function () {
      const inputPw = prompt('수정하려면 비밀번호(숫자 4자리)를 입력하세요:');
      if (inputPw === null) return;
      if (inputPw !== savedPassword) {
        alert('비밀번호가 일치하지 않습니다.');
        return;
      }
      const updated = prompt('수정할 내용을 입력하세요:', currentMessage);
      if (updated !== null && updated.trim() !== '') {
        currentMessage = updated.trim();
        content.textContent = `: ${currentMessage} `;
      }
    });

    // 삭제 버튼
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.textContent = '삭제';
    deleteBtn.className = 'small-btn delete-btn';
    deleteBtn.addEventListener('click', function () {
      const inputPw = prompt('삭제하려면 비밀번호(숫자 4자리)를 입력하세요:');
      if (inputPw === null) return;
      if (inputPw !== savedPassword) {
        alert('비밀번호가 일치하지 않습니다.');
        return;
      }
      li.remove();
    });

    li.append(author, content, editBtn, deleteBtn);
    list.append(li);

    form.reset();
    nameInput.focus();
  });
}

if (nameInput) nameInput.addEventListener('input', clearNotice);
if (passwordInput) passwordInput.addEventListener('input', clearNotice);
if (messageInput) messageInput.addEventListener('input', clearNotice);