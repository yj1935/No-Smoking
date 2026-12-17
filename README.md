# No Smoking Together

금연 출석체크와 방명록을 넣어 만든 금연 커뮤니티 사이트입니다.

## 공개 주소
- https://yj1935.github.io/No-Smoking/
- 방명록은 localhost에서 실행합니다.

## 실행 방법
1. 프로젝트 폴더의 `config.example.json`을 복사해서 `config.json`으로 만듭니다.
   ```powershell
   Copy-Item config.example.json config.json
   ```
2. `config.json`의 `API_PUBLIC_KEY`에 수업에서 받은 공개 키를 넣고, `BOOK_ID`는 본인 수업용 별칭으로 바꿉니다. 키 값은 GitHub나 README에 올리지 않습니다.
3. 정적 서버로 `guestbook.html`을 엽니다.
   - 터미널: `python -m http.server 8000` 실행 후 `http://localhost:8000/guestbook.html` 접속
   - VS Code Live Server: `guestbook.html` 우클릭 → `Open with Live Server`로 열고 주소창의 `127.0.0.1`을 `localhost`로 바꿔 접속 (예: `http://localhost:5500/guestbook.html`)
4. GitHub Pages에는 `config.json`이 없어서 방명록이 동작하지 않으며, 로컬에서만 실행합니다.

## 기능과 캡처
- 홈(`index.html`), 서비스 소개&금연 팁(`about.html`), 글 남기기(`guestbook.html`) 세 페이지를 메뉴로 이동하고, 폭 375px에서는 메뉴가 세로로 접힙니다.
- 홈에서 인사 바꾸기를 누르면 문구가 바뀌면서 클릭 횟수가 올라가고, 다크 모드 전환과 하루 1회 출석체크(연속 일수 `localStorage` 저장)도 됩니다.
- 방명록에서 닉네임, 숫자 4자리 비밀번호, 메시지를 입력해 남기면 서버에 저장되고 `저장 완료 · 글 번호`가 뜹니다.
- 목록 보기 버튼으로 저장된 글을 불러오고, 새로고침한 뒤 다시 조회해도 같은 글이 남아 있습니다.
- 수정할 내용을 적고 해당 글의 수정 버튼을 눌러 비밀번호를 맞추면 수정한 뒤 다시 조회해서 `수정 확인 · 글 번호`가 뜹니다.
- 삭제 버튼을 눌러 비밀번호를 확인하고 지우면 같은 글 번호를 다시 조회해 삭제 여부를 확인한 뒤 `삭제 확인 · 글 번호`를 띄웁니다.

### 캡처 1 (다크 모드 + 클릭 횟수가 올라간 홈 화면, Pages)
![홈 다크 모드 캡처](screenshots/capture1.png)

### 캡처 2 (글 저장과 글 번호, localhost)
![방명록 저장 캡처](screenshots/capture2.png)

### 캡처 3 (같은 글 수정 후 목록, localhost)
![방명록 수정 캡처](screenshots/capture3.png)

## 코드 설명
### 요청을 보내는 코드
- `load-config.js`의 `loadConfig()`에서 `fetch('./config.json', { cache: 'no-store' })`로 설정 파일을 읽어 `API_BASE_URL`, `API_PUBLIC_KEY`, `BOOK_ID`에 넣어둡니다.
- `guestbook.js`의 `getRows(url)`는 `apikey` 헤더와 `cache: 'no-store'`를 붙여 GET 요청으로 목록이나 특정 글 번호를 가져옵니다.
- 글 저장(`submitMessage`)은 `POST`로 `{ book_id: BOOK_ID, name, message }`를 보내고, 저장된 글 번호를 바로 받으려고 `Prefer: 'return=representation'` 헤더를 붙였습니다.
- 수정(`updateMessage`)은 `book_id`와 `id=eq.글번호` 조건을 붙인 주소로 `PATCH`를 보내 내용만 바꾸고, 끝난 뒤 `getRows`로 다시 조회합니다. 삭제(`deleteMessage`)도