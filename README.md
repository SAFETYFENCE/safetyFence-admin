# SafetyFence Admin Dashboard

GPS 기반 안전 모니터링 시스템(SafetyFence)의 관리자 웹 대시보드입니다.
보호자가 피보호자(어르신)의 위치, 지오펜스, 복약, 일정 등을 관리할 수 있습니다.

## 기술 스택

- **React 19** + **Vite 7**
- **TailwindCSS 3** (스타일링)
- **React Query** (서버 상태 관리)
- **React Router DOM v7** (라우팅)
- **Axios** (HTTP 클라이언트)
- **Recharts** (차트)
- **date-fns** (날짜 유틸)

## 주요 기능

### 보호자 대시보드 (`/dashboard`)
- 연결된 피보호자 목록 조회 및 선택
- 피보호자별 상세 정보 (지오펜스, 복약, 일정, 활동 로그)
- 캘린더 기반 날짜별 데이터 필터링
- 다중 선택 모드로 여러 피보호자에게 일괄 등록 (지오펜스, 복약, 일정)

### 시스템 관리자 (`/admin`)
- 전체 사용자 관리 (조회, 검색, 삭제, 비밀번호 초기화)
- 보호자-피보호자 연결 관리
- 시스템 통계 (사용자 수, 연결 수, 지오펜스, 복약, 일정, 로그)

### 공개 페이지
- `/login` - 로그인 (전화번호 + 비밀번호)
- `/privacy-policy` - 개인정보처리방침
- `/account-deletion` - 계정 삭제 (3단계 본인 인증)

## 프로젝트 구조

```
src/
├── components/
│   ├── common/          # 공통 UI (Button, Card, Input, Loading)
│   ├── dashboard/       # 대시보드 전용 (StatsCard, WardCard)
│   └── layout/          # 레이아웃 (Layout, Navbar)
├── context/
│   └── AuthContext.jsx   # 인증 상태 관리
├── lib/
│   └── queryClient.js    # React Query 설정
├── pages/                # 페이지 컴포넌트
├── services/             # API 서비스 레이어
│   ├── api.js            # Axios 인스턴스 (인터셉터)
│   ├── auth.js           # 인증 API
│   ├── admin.js          # 관리자 API
│   ├── wards.js          # 피보호자 관리
│   ├── geofence.js       # 지오펜스
│   ├── medications.js    # 복약
│   ├── calendar.js       # 일정
│   ├── logs.js           # 활동 로그
│   └── notifications.js  # 알림
└── utils/                # 유틸리티 (상수, 날짜 포맷)
```

## 시작하기

### 설치

```bash
npm install
```

### 환경 변수

`.env.local` 파일 생성:

```bash
VITE_API_URL=https://safetyfencecompany.com
VITE_ADMIN_PHONE=01012345678
```

| 변수 | 설명 |
|------|------|
| `VITE_API_URL` | 백엔드 API 서버 주소 |
| `VITE_ADMIN_PHONE` | 시스템 관리자 전화번호 (이 번호로 로그인 시 관리자 권한 부여) |

### 개발 서버

```bash
npm run dev
```

### 프로덕션 빌드

```bash
npm run build
```

## 인증 흐름

1. 전화번호 + 비밀번호로 `POST /user/signIn` 호출
2. 응답에서 `apiKey` 수신 → `localStorage`에 저장
3. 이후 모든 요청에 `X-API-Key` 헤더 자동 추가 (Axios 인터셉터)
4. `VITE_ADMIN_PHONE`과 일치하면 관리자 권한 부여
5. 401 응답 시 자동 로그아웃 및 로그인 페이지 리다이렉트

## 라우팅

| 경로 | 접근 권한 | 설명 |
|------|----------|------|
| `/login` | 공개 (인증 시 리다이렉트) | 로그인 |
| `/privacy-policy` | 공개 | 개인정보처리방침 |
| `/account-deletion` | 공개 | 계정 삭제 |
| `/dashboard` | 보호자 전용 | 보호자 대시보드 |
| `/admin` | 관리자 전용 | 시스템 관리 |

## 배포

AWS S3 + CloudFront로 배포합니다. 자세한 내용은 아래 문서를 참고하세요.

- [QUICKSTART.md](./QUICKSTART.md) - 빠른 배포 가이드
- [DEPLOYMENT.md](./DEPLOYMENT.md) - 상세 배포 가이드

```bash
# 배포 스크립트 실행
chmod +x scripts/deploy-aws.sh
./scripts/deploy-aws.sh
```