# SafetyFence Admin AWS 배포 가이드

AWS S3 + CloudFront를 사용한 프로덕션 배포 완벽 가이드입니다.

---

## 📋 배포 전 준비

### 1. AWS 계정 설정

**필요한 것:**
- AWS 계정
- IAM 사용자 (S3, CloudFront 권한)
- Access Key ID & Secret Access Key

**IAM 권한:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:*",
        "cloudfront:*"
      ],
      "Resource": "*"
    }
  ]
}
```

### 2. AWS CLI 설치

**macOS:**
```bash
brew install awscli
```

**Windows:**
[AWS CLI Installer 다운로드](https://aws.amazon.com/cli/)

**Linux:**
```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

### 3. AWS CLI 설정

```bash
aws configure

# 입력 사항:
# AWS Access Key ID: [IAM에서 발급받은 키]
# AWS Secret Access Key: [IAM에서 발급받은 시크릿]
# Default region name: ap-northeast-2
# Default output format: json
```

확인:
```bash
aws s3 ls  # 정상 작동하면 OK
```

---

## 🚀 1단계: S3 배포

### 환경 변수 설정

`.env.production` 파일 수정:

```bash
# 백엔드 API URL (실제 배포된 백엔드 주소)
VITE_API_URL=https://safetyfencecompany.com

# 관리자 전화번호
VITE_ADMIN_PHONE=01099999999
```

### 배포 스크립트 설정

`scripts/deploy-aws.sh` 파일 수정:

```bash
# S3 버킷명
S3_BUCKET="safetyfence-admin"

# CloudFront Distribution ID (첫 배포 후 추가)
CLOUDFRONT_DISTRIBUTION_ID="YOUR_DISTRIBUTION_ID"

# AWS 리전
AWS_REGION="ap-northeast-2"
```

### 첫 번째 배포 실행

```bash
# 실행 권한 부여 (최초 1회)
chmod +x scripts/deploy-aws.sh

# 배포 실행
./scripts/deploy-aws.sh
```

스크립트가 자동으로:
1. ✅ 프로덕션 빌드 (`npm run build`)
2. ✅ S3 버킷 생성 (없으면)
3. ✅ 파일 업로드
4. ✅ S3 URL 출력

### S3 정적 웹사이트 호스팅 설정

**AWS Console → S3 → 버킷 선택 → 속성:**

1. **정적 웹 사이트 호스팅** 활성화
   - 인덱스 문서: `index.html`
   - 오류 문서: `index.html`

2. **권한 → 퍼블릭 액세스 차단** 해제

3. **버킷 정책** 추가:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::safetyfence-admin/*"
    }
  ]
}
```

### S3 URL 접속 테스트

```
  http://safetyfence-admin.s3-website-us-east-1.amazonaws.com
```

⚠️ HTTP만 지원, HTTPS 필요하면 CloudFront 설정 필요

---

## ☁️ 2단계: CloudFront 설정 (HTTPS)

### CloudFront Distribution 생성

**AWS Console → CloudFront → Create Distribution**

### Origin 설정

- **Origin domain**: S3 버킷 웹사이트 엔드포인트 선택
  - ❌ 자동 완성 선택 X (S3 bucket 직접)
  - ✅ 수동 입력: `safetyfence-admin.s3-website-ap-northeast-2.amazonaws.com`
- **Protocol**: HTTP only
- **Name**: safetyfence-admin-origin

### Default Cache Behavior

- **Viewer protocol policy**: Redirect HTTP to HTTPS ⭐
- **Allowed HTTP methods**: GET, HEAD, OPTIONS
- **Cache policy**: CachingOptimized
- **Origin request policy**: None

### Settings

- **Price class**: Use all edge locations (최고 성능)
- **Alternate domain names (CNAMEs)**: 커스텀 도메인 (선택)
- **Default root object**: `index.html`

### 생성 완료

- Distribution이 배포되기까지 **5-10분** 소요
- Status가 "Enabled"가 되면 사용 가능

### Custom Error Response 설정 ⭐ 중요!

React Router를 위한 설정 (SPA 라우팅)

**CloudFront → Error Pages → Create Custom Error Response:**

**404 에러:**
- HTTP error code: 404
- Customize error response: Yes
- Response page path: `/index.html`
- HTTP response code: 200

**403 에러:**
- HTTP error code: 403
- Customize error response: Yes
- Response page path: `/index.html`
- HTTP response code: 200

### Distribution ID 확인 및 설정

1. CloudFront Distribution 목록에서 **ID** 복사 (예: `E1A2B3C4D5E6F7`)

2. `scripts/deploy-aws.sh` 수정:
```bash
CLOUDFRONT_DISTRIBUTION_ID="E1A2B3C4D5E6F7"  # 실제 ID
```

3. 재배포:
```bash
./scripts/deploy-aws.sh
```

이제 자동으로 CloudFront 캐시도 무효화됩니다!

### CloudFront URL 접속

```
https://d123abc456def.cloudfront.net
```

✅ HTTPS 자동 지원!

---

## 🔒 3단계: 백엔드 CORS 설정

### WebConfig.java 수정

배포된 CloudFront URL을 CORS에 추가:

```java
@Override
public void addCorsMappings(CorsRegistry registry) {
    registry.addMapping("/api/**")
            .allowedOriginPatterns(
                    "http://localhost:5173",              // 개발
                    "http://localhost:3000",
                    "https://d123abc456def.cloudfront.net",  // CloudFront ⭐
                    "https://admin.yourdomain.com"        // 커스텀 도메인 (선택)
            )
            .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(true)
            .maxAge(3600);

    // 다른 엔드포인트도 동일하게 추가
    registry.addMapping("/user/**")
            .allowedOriginPatterns("*")
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(true);

    // ... (나머지 엔드포인트도 추가)
}
```

### 백엔드 재시작

```bash
# Spring Boot 재시작
./gradlew bootRun
# 또는 Docker
docker restart backend-container
```

---

## ✅ 배포 후 테스트

### 기능 테스트 체크리스트

- [ ] CloudFront URL 접속 (HTTPS)
- [ ] 로그인 기능 정상
- [ ] 관리자 로그인 → `/admin` 접근
- [ ] 보호자 로그인 → `/dashboard` 접근
- [ ] 로그아웃 기능
- [ ] 모든 API 호출 정상 (CORS 에러 없음)
- [ ] 페이지 새로고침 시 라우팅 정상 (404 없음)
- [ ] 모달, 폼 등 모든 UI 컴포넌트 정상

### 성능 테스트

Chrome DevTools → Lighthouse:
- Performance: 90+ 목표
- Accessibility: 90+ 목표
- Best Practices: 90+ 목표
- SEO: 80+ 목표

---

## 🔄 재배포 (업데이트)

코드 수정 후 재배포는 간단합니다:

```bash
./scripts/deploy-aws.sh
```

자동으로:
1. ✅ 프로덕션 빌드
2. ✅ S3 업로드 (변경된 파일만)
3. ✅ CloudFront 캐시 무효화
4. ✅ 2-3분 내 반영

---

## 🌐 커스텀 도메인 설정 (선택)

### 1. Route 53 도메인 또는 외부 도메인 준비

### 2. ACM(AWS Certificate Manager)에서 SSL 인증서 발급

**⚠️ 중요: us-east-1 리전에서 발급해야 함!**

```bash
# us-east-1 리전으로 변경
aws configure set region us-east-1

# 인증서 요청
aws acm request-certificate \
  --domain-name admin.yourdomain.com \
  --validation-method DNS
```

도메인 소유권 검증 (DNS 레코드 추가)

### 3. CloudFront에 커스텀 도메인 추가

**CloudFront → Distribution → Settings:**
- **Alternate domain names (CNAMEs)**: `admin.yourdomain.com`
- **Custom SSL certificate**: ACM에서 발급받은 인증서 선택

### 4. DNS 레코드 추가

**Route 53 또는 외부 DNS:**
- Type: CNAME
- Name: admin
- Value: `d123abc456def.cloudfront.net`

### 완료!

```
https://admin.yourdomain.com
```

---

## 🆘 문제 해결

### CORS 에러 발생

**증상:**
```
Access to XMLHttpRequest has been blocked by CORS policy
```

**해결:**
1. 백엔드 `WebConfig.java`에 CloudFront URL 추가했는지 확인
2. 백엔드 재시작했는지 확인
3. 브라우저 개발자 도구 → Network 탭에서 실제 요청 URL 확인
4. CloudFront URL과 WebConfig URL이 정확히 일치하는지 확인

### 404 에러 (페이지 새로고침 시)

**증상:**
```
This page could not be found
```

**원인:** CloudFront Custom Error Response 미설정

**해결:**
1. CloudFront → Error Pages
2. 404, 403 에러를 `/index.html` (200)로 리다이렉트 설정

### CloudFront 캐시 문제

**증상:** 코드 변경했는데 이전 버전이 보임

**해결:**
1. 배포 스크립트가 자동으로 캐시 무효화 (CLOUDFRONT_DISTRIBUTION_ID 설정됨)
2. 수동 무효화:
```bash
aws cloudfront create-invalidation \
  --distribution-id E1A2B3C4D5E6F7 \
  --paths "/*"
```
3. 브라우저 하드 리프레시 (Ctrl+Shift+R 또는 Cmd+Shift+R)

### 환경 변수가 적용 안됨

**증상:** `import.meta.env.VITE_API_URL`이 undefined

**해결:**
1. `.env.production` 파일 존재 확인
2. 환경 변수가 `VITE_` 접두사로 시작하는지 확인
3. 빌드 시 환경 변수 포함되는지 확인
4. 재빌드: `npm run build`

### S3 권한 문제

**증상:** 403 Forbidden

**해결:**
1. 버킷 정책이 올바른지 확인
2. 퍼블릭 액세스 차단이 해제되어 있는지 확인
3. 버킷 정책 다시 적용

---

## 💰 AWS 비용 예상

### S3 스토리지
- 월 $0.025/GB (ap-northeast-2)
- Admin 앱 크기: ~2-5MB
- **예상 비용: 월 $0.10 미만**

### S3 요청
- PUT/COPY/POST: $0.005/1,000건
- GET: $0.0004/1,000건
- 배포 시 수백 건, 사용자 접속 시 수천 건
- **예상 비용: 월 $0.50 미만**

### CloudFront
- **무료 티어 (12개월):**
  - 월 50GB 전송
  - 월 2백만 HTTP/HTTPS 요청
- 무료 티어 초과 후:
  - $0.085/GB (한국 리전)
  - $0.0075/10,000 HTTPS 요청
- **예상 비용: 무료 티어 내 또는 월 $1-5**

### 총 예상 비용
- **무료 티어 기간: 월 $1 미만**
- **유료 전환 후: 월 $2-10** (소규모 사용 기준)

---

## 📝 Best Practices

### 보안
- [ ] HTTPS 강제 (CloudFront)
- [ ] API 키는 환경 변수로만 관리
- [ ] S3 버킷 정책 최소 권한 원칙
- [ ] CloudFront WAF 설정 (선택, 고급)

### 성능
- [ ] 이미지 최적화
- [ ] Code splitting 활용
- [ ] CloudFront 캐시 정책 최적화
- [ ] Gzip/Brotli 압축 활성화

### 모니터링
- [ ] CloudWatch 알람 설정
- [ ] CloudFront 액세스 로그 활성화
- [ ] 비용 알림 설정

---

더 간단한 가이드는 `QUICKSTART.md` 참고
