const actions = document.querySelector('#actions');
const form = document.querySelector('#guestbook-form');
const list = document.querySelector('#list');
const notice = document.querySelector('#notice');
const loadNotice = document.querySelector('#load-notice');
const editInput = document.querySelector('#edit-message');
const passwordInput = document.querySelector('#password');
const PIN_STORAGE_KEY = 'guestbookPins';
let endpoint;
let bookUrl;

function getPins() {
  try {
    return JSON.parse(localStorage.getItem(PIN_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function savePin(id, pin) {
  const pins = getPins();
  pins[String(id)] = pin;
  localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(pins));
}

function removePin(id) {
  const pins = getPins();
  delete pins[String(id)];
  localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(pins));
}

function checkPin(id, actionLabel) {
  const savedPin = getPins()[String(id)];
  if (!savedPin) return true; // 저장된 비밀번호가 없는 기존 글은 그대로 진행
  const inputPin = window.prompt(`${actionLabel}하려면 비밀번호(숫자 4자리)를 입력하세요:`);
  if (inputPin === null) return false;
  if (inputPin.trim() !== savedPin) {
    window.alert('비밀번호가 일치하지 않습니다.');
    return false;
  }
  return true;
}

async function runAction(action, value) {
  if (actions.disabled) return;
  actions.disabled = true;
  try {
    await action(value);
  } finally {
    actions.disabled = false;
  }
}

async function getRows(url) {
  const response = await fetch(url, { headers: { apikey: API_PUBLIC_KEY }, cache: 'no-store' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

// Create
async function submitMessage() {
  const name = document.querySelector('#name').value.trim();
  const password = passwordInput.value.trim();
  const message = document.querySelector('#message').value.trim();

  if (!name) {
    notice.textContent = '닉네임을 입력하세요.';
    return;
  }
  if (!/^\d{4}$/.test(password)) {
    notice.textContent = '비밀번호는 숫자 4자리로 입력하세요.';
    passwordInput.focus();
    return;
  }
  if (!message) {
    notice.textContent = '메시지를 입력하세요.';
    return;
  }

  notice.textContent = '저장 중';
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { apikey: API_PUBLIC_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ book_id: BOOK_ID, name, message })
    });
    if (!response.ok) {
      notice.textContent = `글을 저장하지 못했습니다 (HTTP ${response.status}).`;
      return;
    }
    const saved = await response.json();
    const newId = saved[0].id;
    savePin(newId, password);
    form.reset();
    list.replaceChildren();
    loadNotice.textContent = '목록 보기를 누르세요.';
    notice.textContent = `저장 완료 · 글 번호 ${newId}`;
  } catch {
    notice.textContent = '저장 결과를 확인할 수 없습니다. 목록 보기로 글을 확인하세요.';
  }
}

function rowButton(label, id, action, extraClass) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = extraClass ? `small-btn ${extraClass}` : 'small-btn';
  button.textContent = label;
  button.setAttribute('aria-label', `글 ${id} ${label}`);
  button.addEventListener('click', function () {
    runAction(action, id);
  });
  return button;
}

// Read
async function loadMessages() {
  loadNotice.textContent = '목록 조회 중';
  try {
    const items = await getRows(bookUrl + '&select=id,name,message&order=id.desc&limit=50');
    list.replaceChildren();
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const row = document.createElement('li');
      const author = document.createElement('strong');
      author.textContent = `#${item.id} ${item.name}`;
      row.append(author, `: ${item.message} `);
      row.append(
        rowButton('수정', item.id, updateMessage),
        rowButton('삭제', item.id, deleteMessage, 'delete-btn')
      );
      list.append(row);
    }
    loadNotice.textContent = items.length ? `최근 글 ${items.length}개` : '아직 남긴 글이 없습니다.';
  } catch (error) {
    list.replaceChildren();
    loadNotice.textContent = `목록을 불러오지 못했습니다 (${error.message}). 목록 보기를 다시 누르세요.`;
  }
}

// Update
async function updateMessage(id) {
  const message = editInput.value.trim();
  if (!message) {
    notice.textContent = '수정할 내용을 입력하세요.';
    return;
  }
  if (!checkPin(id, '수정')) return;

  const rowUrl = bookUrl + '&id=eq.' + id;
  notice.textContent = '수정 중';
  try {
    const response = await fetch(rowUrl, {
      method: 'PATCH',
      headers: { apikey: API_PUBLIC_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ message })
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const changed = await response.json();
    if (!changed.length) {
      notice.textContent = '수정된 글이 없습니다. 방명록 태그와 글 번호를 확인하세요.';
      return;
    }
    const rows = await getRows(rowUrl);
    if (rows.length === 1 && rows[0].id === id && rows[0].message === message) {
      notice.textContent = `수정 확인 · 글 번호 ${id}`;
      editInput.value = '';
    } else {
      notice.textContent = '같은 글 번호에서 수정한 내용을 확인할 수 없습니다.';
    }
    await loadMessages();
  } catch (error) {
    notice.textContent = `수정 결과를 확인할 수 없습니다 (${error.message}). 목록 보기를 누르세요.`;
  }
}

// Delete
async function deleteMessage(id) {
  if (!checkPin(id, '삭제')) return;
  if (!window.confirm(`글 ${id}번을 삭제하시겠습니까?`)) return;

  const rowUrl = bookUrl + '&id=eq.' + id;
  notice.textContent = '삭제 중';
  try {
    const response = await fetch(rowUrl, {
      method: 'DELETE', headers: { apikey: API_PUBLIC_KEY }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const remaining = await getRows(rowUrl);
    if (remaining.length) {
      notice.textContent = '글이 남아 있습니다. 방명록 태그와 글 번호를 확인하세요.';
    } else {
      removePin(id);
      notice.textContent = `삭제 확인 · 글 번호 ${id}`;
    }
    await loadMessages();
  } catch (error) {
    notice.textContent = `삭제 결과를 확인할 수 없습니다 (${error.message}). 목록 보기를 누르세요.`;
  }
}

form.addEventListener('submit', function (event) {
  event.preventDefault();
  runAction(submitMessage);
});
document.querySelector('#reload-button').addEventListener('click', function () {
  runAction(loadMessages);
});

loadConfig().then(function (ready) {
  if (!ready) return;
  endpoint = API_BASE_URL + '/rest/v1/guestbook';
  bookUrl = endpoint + '?book_id=eq.' + encodeURIComponent(BOOK_ID);
  actions.disabled = false;
});