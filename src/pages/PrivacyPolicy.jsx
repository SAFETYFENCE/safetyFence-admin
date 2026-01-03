import React from 'react';
import { useNavigate } from 'react-router-dom';

const PrivacyPolicy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8">
        {/* 헤더 */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            뒤로가기
          </button>
          <h1 className="text-3xl font-bold text-gray-900 text-center">개인정보처리방침</h1>
        </div>

        {/* 본문 */}
        <div className="prose prose-sm max-w-none space-y-6 text-gray-700">
          {/* 개인정보 수집·이용 내역 */}
          <section className="border-l-4 border-blue-500 pl-4 bg-blue-50 p-4 rounded-r">
            <h2 className="text-xl font-bold text-gray-900 mb-3">개인정보 수집·이용 내역</h2>
            <p className="leading-relaxed">
              '안전울타리' 실증 테스트 팀은(는) 테스트 참여자 식별 및 원활한 서비스 제공을 위해 「개인정보 보호법」 등 관련 법령에 따라 아래와 같이 개인정보를 수집·이용하고자 합니다. 내용을 자세히 읽어보신 후 동의 여부를 결정하여 주시기 바랍니다.
            </p>
          </section>

          {/* GPS 안심 서비스 개인정보처리방침 */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">GPS 안심 서비스 '안전울타리' 개인정보처리방침</h2>
            <p className="leading-relaxed">
              안전울타리팀은(는) 개인정보보호법, 위치정보의 보호 및 이용 등에 관한 법률 등 관련 법령을 준수하며, '안전울타리' 서비스 이용자의 개인정보 및 위치정보를 보호하고 이와 관련한 고충을 신속하고 원활하게 처리할 수 있도록 다음과 같이 개인정보처리방침을 수립·공개합니다.
            </p>
          </section>

          {/* 제1조 */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-3">제1조 (개인정보의 수집 및 처리 목적)</h3>
            <p className="leading-relaxed mb-3">
              회사는 다음의 목적을 위하여 개인정보를 수집하고 처리합니다. 처리하고 있는 개인정보는 다음의 목적 이외의 용도로는 이용되지 않으며, 이용 목적이 변경되는 경우에는 관련 법령에 따라 별도의 동의를 받는 등 필요한 조치를 이행할 예정입니다.
            </p>
            <div className="ml-4 space-y-3">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">1. 서비스 제공 및 회원 관리</h4>
                <ul className="list-disc ml-6 space-y-1">
                  <li>GPS 위치 기반 안심 서비스 '안전울타리' 실증 테스트 참여자(어르신 및 보호자) 식별 및 본인 확인</li>
                  <li>어르신의 현재 위치 확인, 지정 장소(집, 복지관 등) 도착 및 이탈 시 알림 전송</li>
                  <li>서비스의 기술적 안정성 검증 및 불편한 점이나 필요한 기능에 대한 의견 수렴</li>
                  <li>서비스 이용 관련 고지·통지 및 원활한 의사소통 경로 확보</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">2. 서비스 개선 및 개발</h4>
                <ul className="list-disc ml-6 space-y-1">
                  <li>서비스 이용 현황 통계 분석, 사용 소감 및 느낀 점 등 인터뷰를 통한 서비스 개선 사항 도출</li>
                  <li>신규 기능 개발 및 맞춤형 서비스 제공을 위한 연구</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 제2조 */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-3">제2조 (수집하는 개인정보의 항목 및 수집 방법)</h3>
            <p className="leading-relaxed mb-3">
              회사는 서비스 제공 및 실증 테스트 진행을 위해 아래와 같은 최소한의 개인정보를 수집합니다. 서비스 이용 과정에서 기기 정보(OS, 기기 식별값), 서비스 이용 기록 등이 자동으로 생성되어 수집될 수 있습니다.
            </p>
            <p className="leading-relaxed mb-2">회사는 다음과 같은 방법으로 개인정보를 수집합니다.</p>
            <ul className="list-disc ml-6 space-y-1">
              <li>실증 테스트 참여 신청 시 서면 또는 온라인 양식을 통해 직접 수집</li>
              <li>서비스 앱 실행 시 스마트폰의 위치정보 수집 기능(GPS)을 통해 자동으로 수집</li>
              <li>유선 상담 또는 인터뷰 과정에서 구두로 수집</li>
            </ul>
          </section>

          {/* 제3조 */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-3">제3조 (개인정보의 처리 및 보유 기간)</h3>
            <div className="space-y-3">
              <p className="leading-relaxed">
                ① 회사는 정보주체로부터 개인정보를 수집 시에 동의받은 개인정보 보유·이용 기간 또는 법령에 따른 보유·이용 기간 내에서 개인정보를 처리·보유합니다.
              </p>
              <div>
                <p className="leading-relaxed mb-2">② 본 실증 테스트를 위해 수집된 개인정보는 다음의 기간 동안 보유 및 이용됩니다.</p>
                <ul className="list-disc ml-6 space-y-1">
                  <li>보유 기간: 실증 테스트 시작일(2026년 1월 14일)로부터 테스트 종료 후 1년까지</li>
                  <li>파기 시점: 보유 기간 경과 시 지체없이 파기</li>
                  <li>근거: 참여자의 동의, 서비스 개선 및 분석 데이터 활용</li>
                </ul>
              </div>
              <p className="leading-relaxed">
                ③ 다만, 위치정보의 경우 「위치정보의 보호 및 이용 등에 관한 법률」 제16조 제2항에 따라 위치정보 수집·이용·제공사실 확인자료를 1년간 자동으로 기록·보존합니다.
              </p>
            </div>
          </section>

          {/* 제4조 */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-3">제4조 (개인정보의 제3자 제공)</h3>
            <p className="leading-relaxed">
              안전울타리는 정보주체의 동의가 있거나 관련 법령의 규정에 의한 경우를 제외하고는 어떠한 경우에도 본 방침에서 명시한 범위를 넘어 이용자의 개인정보를 제3자에게 제공하지 않습니다. 단, 어르신의 긴급한 구조 요청 등 생명이나 신체에 급박한 위험이 확인되는 경우 관련 법령(재난 및 안전관리 기본법 등)에 따라 구조기관(소방서, 경찰서 등)에 위치정보를 제공할 수 있습니다.
            </p>
          </section>

          {/* 제5조 */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-3">제5조 (개인정보처리의 위탁)</h3>
            <p className="leading-relaxed">
              안전울타리는 원활한 서비스 제공을 위해 필요한 경우 개인정보 처리업무를 외부에 위탁할 수 있습니다. 위탁 시에는 위탁받는 자(수탁자)와 위탁업무 내용에 대해 참여자에게 사전에 알리고 동의를 받으며, 관련 법령에 따라 수탁자가 개인정보를 안전하게 처리하도록 관리·감독하겠습니다.
            </p>
          </section>

          {/* 제6조 */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-3">제6조 (정보주체와 법정대리인의 권리·의무 및 행사방법)</h3>
            <div className="space-y-3">
              <div>
                <p className="leading-relaxed mb-2">① 정보주체(어르신, 보호자)는 회사에 대해 언제든지 다음 각 호의 개인정보 보호 관련 권리를 행사할 수 있습니다.</p>
                <ul className="list-decimal ml-6 space-y-1">
                  <li>개인정보 열람 요구</li>
                  <li>오류 등이 있을 경우 정정 요구</li>
                  <li>삭제 요구</li>
                  <li>처리정지 요구</li>
                </ul>
              </div>
              <p className="leading-relaxed">
                ② 권리 행사는 서면, 전화, 전자우편 등을 통하여 하실 수 있으며 회사는 이에 대해 지체없이 조치하겠습니다.
              </p>
              <p className="leading-relaxed">
                ③ 정보주체가 개인정보의 오류 등에 대한 정정 또는 삭제를 요구한 경우에는 회사는 정정 또는 삭제를 완료할 때까지 당해 개인정보를 이용하거나 제공하지 않습니다.
              </p>
            </div>
          </section>

          {/* 제7조 */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-3">제7조 (개인정보의 파기)</h3>
            <div className="space-y-3">
              <p className="leading-relaxed">
                ① 회사는 개인정보 보유 기간의 경과, 처리목적 달성 등 개인정보가 불필요하게 되었을 때에는 지체없이 해당 개인정보를 파기합니다.
              </p>
              <div>
                <p className="leading-relaxed mb-2">② 개인정보 파기의 절차 및 방법은 다음과 같습니다.</p>
                <ul className="list-decimal ml-6 space-y-1">
                  <li>파기절차: 파기 사유가 발생한 개인정보를 선정하고, 회사의 개인정보 보호책임자의 승인을 받아 파기합니다.</li>
                  <li>파기방법: 전자적 파일 형태의 정보는 기록을 재생할 수 없는 기술적 방법을 사용하여 삭제하고, 종이에 출력된 개인정보는 분쇄기로 분쇄하거나 소각하여 파기합니다.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 제8조 */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-3">제8조 (개인정보의 안전성 확보 조치)</h3>
            <p className="leading-relaxed mb-2">
              회사는 이용자의 소중한 개인정보, 특히 민감할 수 있는 위치정보의 안전성 확보를 위해 다음과 같은 기술적·관리적·물리적 조치를 취하고 있습니다.
            </p>
            <ul className="list-decimal ml-6 space-y-1">
              <li>개인정보의 암호화: 이용자의 위치정보 등 주요 개인정보는 암호화하여 저장 및 관리되고 있습니다.</li>
            </ul>
          </section>

          {/* 제9조 */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-3">제9조 (개인정보 보호책임자)</h3>
            <div className="space-y-3">
              <p className="leading-relaxed mb-2">
                ① 회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와 관련한 정보주체의 불만 처리 및 피해구제 등을 위하여 아래와 같이 개인정보 보호책임자를 지정하고 있습니다.
              </p>
              <div className="bg-gray-100 p-4 rounded-lg">
                <p className="font-semibold">개인정보 보호책임자</p>
                <p>• 성명: 석정운, 정종인</p>
                <p>• 연락처: 010-3426-5593, 010-8909-9721</p>
              </div>
              <p className="leading-relaxed">
                ② 정보주체는 서비스 이용 과정에서 발생한 모든 개인정보 보호 관련 문의, 불만 처리, 피해구제 등에 관한 사항을 개인정보 보호책임자 및 담당부서로 문의할 수 있습니다. 회사는 정보주체의 문의에 대해 신속하게 답변 및 처리해드릴 것입니다.
              </p>
            </div>
          </section>

          {/* 제10조 */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-3">제10조 (개인정보처리방침 변경)</h3>
            <p className="leading-relaxed">
              이 개인정보처리방침은 시행일로부터 적용되며, 법령 및 방침에 따른 변경내용의 추가, 삭제 및 정정이 있는 경우에는 변경사항의 시행 7일 전부터 공지사항을 통하여 고지할 것입니다.
            </p>
          </section>

          {/* 공고 및 시행일자 */}
          <section className="border-t-2 border-gray-300 pt-6 mt-8">
            <div className="text-center space-y-2">
              <p className="font-semibold">• 공고일자: 2025년 10월 14일</p>
              <p className="font-semibold">• 시행일자: 2025년 12월 30일</p>
            </div>
          </section>
        </div>

        {/* 닫기 버튼 */}
        <div className="mt-8 text-center">
          <button
            onClick={() => navigate(-1)}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
