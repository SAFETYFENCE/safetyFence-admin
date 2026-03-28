# 🚀 AWS S3 + CloudFront 배포 가이드

## 1. AWS CLI 설정

```bash
# AWS CLI 설치 확인
aws --version

# 설정
aws configure
# Access Key ID, Secret Key, Region(ap-northeast-2) 입력
```

## 2. 환경 변수 설정

`.env.production` 수정:
```bash
VITE_API_URL=https://safetyfencecompany.com
VITE_ADMIN_PHONE=01099999999
```

## 3. 배포 스크립트 설정

`scripts/deploy-aws.sh` 확인:
```bash
S3_BUCKET="safetyfence-admin"                      # S3 버킷명
CLOUDFRONT_DISTRIBUTION_ID="YOUR_DISTRIBUTION_ID"  # CloudFront ID (나중에)
```

## 4. 배포 실행

```bash
./scripts/deploy-aws.sh
```

---

## 배포 전 체크리스트

- [ ] `.env.production`에서 `VITE_API_URL` 설정
- [ ] `.env.production`에서 `VITE_ADMIN_PHONE` 설정
- [ ] 백엔드가 배포되어 있고 접근 가능
- [ ] 로컬에서 `npm run build` 테스트 완료

## 배포 후 체크리스트

- [ ] 백엔드 CORS에 프론트엔드 URL 추가
- [ ] 로그인 기능 테스트
- [ ] 관리자/보호자 페이지 접근 테스트
- [ ] API 통신 정상 확인

## 5. CloudFront 설정 (선택, HTTPS용)

AWS Console → CloudFront → Create Distribution:
- Origin: S3 버킷 웹사이트 엔드포인트
- Viewer protocol: Redirect HTTP to HTTPS
- Error pages: 404, 403 → `/index.html` (200)

Distribution ID를 `scripts/deploy-aws.sh`에 추가 후 재배포

## 6. 백엔드 CORS 설정

배포된 URL을 백엔드 `WebConfig.java`에 추가:

```java
registry.addMapping("/**")
    .allowedOriginPatterns(
        "http://localhost:5173",                     // 개발
        "https://d123abc.cloudfront.net",           // CloudFront
        "https://admin.yourdomain.com"              // 커스텀 도메인
    )
```

백엔드 재시작 필수!

---

## 🆘 문제 해결

**CORS 에러**
→ 백엔드 WebConfig에 CloudFront URL 추가

**404 에러 (페이지 새로고침)**
→ CloudFront Custom Error Response 설정 (404→index.html)

**API 연결 안됨**
→ `.env.production`의 `VITE_API_URL` 확인

**CloudFront 캐시 문제**
→ 배포 스크립트가 자동 무효화, 또는 수동:
```bash
aws cloudfront create-invalidation --distribution-id E123 --paths "/*"
```
