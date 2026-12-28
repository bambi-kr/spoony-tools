# spoony 경제도구 (Next.js App Router)

네이버 블로그(`spoony_in_the_world`)와 스레드 유입을 연결하는 직장인·생활경제 계산기 허브입니다.

## 포함된 페이지 (개별 SEO 라우트)
- `/` : 메인 허브
- `/annual-leave/` : 연차수당 간이 계산기 (2026 기준)
- `/tax-dependent/` : 연말정산 부양가족 공제 체크기 (2026/2027 비교)
- `/youth-2027/` : 2027 청년 지원금 자격 & 예상 혜택 계산기
- `/about/` : 사이트 소개
- `/privacy/` : 개인정보처리방침 및 면책 안내 (애드센스 심사 대비)

## Cloudflare Pages 배포 설정
1. 이 폴더의 파일들을 GitHub 저장소(`spoony-tools`) 루트에 올립니다.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Import an existing Git repository**
3. 저장소(`spoony-tools`) 선택 후 아래 설정 입력:
   - **Framework preset**: `Next.js (Static HTML Export)` (또는 `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
4. **Save and Deploy** 클릭

## 로컬 실행
```bash
npm install
npm run dev
```
