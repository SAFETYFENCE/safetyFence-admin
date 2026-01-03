#!/bin/bash

# SafetyFence Admin - AWS S3 + CloudFront 배포 스크립트
# 사용법: ./scripts/deploy-aws.sh

# 색상 정의
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 설정 (실제 값으로 변경하세요)
S3_BUCKET="safetyfence-admin"
CLOUDFRONT_DISTRIBUTION_ID="E3LIWPQVYOSNNM"  # CloudFront Distribution ID
AWS_REGION="ap-northeast-2"

echo -e "${BLUE}🚀 SafetyFence Admin 배포 시작...${NC}\n"

# 1. 환경 변수 확인
echo -e "${YELLOW}📋 환경 변수 확인 중...${NC}"
if [ ! -f ".env.production" ]; then
    echo -e "${RED}❌ .env.production 파일이 없습니다!${NC}"
    exit 1
fi

# .env.production 파일 내용 표시 (비밀번호 제외)
echo -e "${GREEN}✓ .env.production 파일 발견${NC}"
grep -v "PASSWORD\|SECRET\|KEY" .env.production | while read line; do
    echo "  $line"
done
echo ""

# 2. 의존성 설치 확인
echo -e "${YELLOW}📦 의존성 확인 중...${NC}"
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    npm install
fi
echo -e "${GREEN}✓ 의존성 확인 완료${NC}\n"

# 3. 프로덕션 빌드
echo -e "${YELLOW}🔨 프로덕션 빌드 중...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ 빌드 실패!${NC}"
    exit 1
fi
echo -e "${GREEN}✓ 빌드 성공${NC}\n"

# 4. 빌드 파일 크기 확인
echo -e "${YELLOW}📊 빌드 파일 크기:${NC}"
du -sh dist/
echo ""

# 5. AWS CLI 설치 확인
echo -e "${YELLOW}☁️  AWS CLI 확인 중...${NC}"
if ! command -v aws &> /dev/null; then
    echo -e "${RED}❌ AWS CLI가 설치되어 있지 않습니다!${NC}"
    echo "설치 방법: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html"
    exit 1
fi
echo -e "${GREEN}✓ AWS CLI 사용 가능${NC}\n"

# 6. S3 버킷 존재 확인
echo -e "${YELLOW}🪣 S3 버킷 확인 중...${NC}"
if ! aws s3 ls "s3://${S3_BUCKET}" &> /dev/null; then
    echo -e "${RED}❌ S3 버킷 '${S3_BUCKET}'이 존재하지 않습니다!${NC}"
    echo "버킷을 생성하시겠습니까? (y/n)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        aws s3 mb "s3://${S3_BUCKET}" --region ${AWS_REGION}
        echo -e "${GREEN}✓ S3 버킷 생성 완료${NC}"
    else
        exit 1
    fi
fi
echo -e "${GREEN}✓ S3 버킷 확인 완료${NC}\n"

# 7. S3에 업로드
echo -e "${YELLOW}📤 S3에 업로드 중...${NC}"
aws s3 sync dist/ "s3://${S3_BUCKET}" \
    --delete \
    --region ${AWS_REGION} \
    --cache-control "public, max-age=31536000" \
    --exclude "index.html" \
    --exclude "*.map"

# index.html은 캐시하지 않음
aws s3 cp dist/index.html "s3://${S3_BUCKET}/index.html" \
    --region ${AWS_REGION} \
    --cache-control "no-cache, no-store, must-revalidate" \
    --content-type "text/html"

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ S3 업로드 실패!${NC}"
    exit 1
fi
echo -e "${GREEN}✓ S3 업로드 완료${NC}\n"

# 8. CloudFront 캐시 무효화
if [ "$CLOUDFRONT_DISTRIBUTION_ID" != "YOUR_DISTRIBUTION_ID" ]; then
    echo -e "${YELLOW}🔄 CloudFront 캐시 무효화 중...${NC}"
    INVALIDATION_ID=$(aws cloudfront create-invalidation \
        --distribution-id ${CLOUDFRONT_DISTRIBUTION_ID} \
        --paths "/*" \
        --query 'Invalidation.Id' \
        --output text)

    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ 무효화 ID: ${INVALIDATION_ID}${NC}"
        echo -e "${YELLOW}⏳ 무효화 완료까지 2-3분 소요...${NC}\n"
    else
        echo -e "${RED}⚠️  CloudFront 캐시 무효화 실패 (수동으로 진행하세요)${NC}\n"
    fi
else
    echo -e "${YELLOW}⚠️  CLOUDFRONT_DISTRIBUTION_ID가 설정되지 않았습니다.${NC}"
    echo -e "${YELLOW}   스크립트 상단에서 설정해주세요.${NC}\n"
fi

# 9. 배포 완료
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ 배포 완료!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${BLUE}🌐 S3 URL:${NC}"
echo "   http://${S3_BUCKET}.s3-website-${AWS_REGION}.amazonaws.com"
echo ""

if [ "$CLOUDFRONT_DISTRIBUTION_ID" != "YOUR_DISTRIBUTION_ID" ]; then
    echo -e "${BLUE}🌐 CloudFront URL:${NC}"
    CLOUDFRONT_DOMAIN=$(aws cloudfront get-distribution \
        --id ${CLOUDFRONT_DISTRIBUTION_ID} \
        --query 'Distribution.DomainName' \
        --output text 2>/dev/null)
    if [ ! -z "$CLOUDFRONT_DOMAIN" ]; then
        echo "   https://${CLOUDFRONT_DOMAIN}"
    else
        echo "   CloudFront 콘솔에서 확인하세요"
    fi
    echo ""
fi

echo -e "${YELLOW}📝 다음 단계:${NC}"
echo "   1. 백엔드 CORS에 배포 URL 추가"
echo "   2. 브라우저에서 로그인 테스트"
echo "   3. 모든 기능 동작 확인"
echo ""
