# Cloud Security Lab Portal

React + TypeScript + Vite로 구성한 개인 클라우드 보안 실습용 프론트엔드입니다.
모든 실습 및 진단은 모의 데이터이며 실제 AWS 자원을 제어하지 않습니다.

## 실행

Node.js 20 이상이 필요합니다. 먼저 [Django 백엔드](../backend/README.md)를
실행하고, 별도 터미널에서 아래 명령을 실행합니다.

```bash
cd frontend
npm install
npm run dev
```

Vite의 로컬 주소에서 접속합니다. /api 요청은 Django의 8000번 포트로 전달됩니다.

```bash
npm run typecheck
npm run build
npm run preview
```

## 구조

- `src/App.tsx`: 전체 화면 조합 및 라우팅
- `src/pages/`: Overview, Environments, Topology, Scenarios, Assessment, Reports
- `src/components/layout/`: 사이드바, 상단바, 페이지 제목
- `src/components/ui/`: 공통 Panel, Pill, Empty
- `src/components/forms/`: 환경 생성 및 진단 실행 폼
- `src/components/`: 테이블, 토폴로지, 모달
- `src/hooks/usePortal.ts`: 화면 상태 및 API 요청 제어
- `src/labService.ts`: Django REST API 클라이언트
- `src/types.ts`: 프론트/백엔드 데이터 계약
- `src/utils/exportReport.ts`: Markdown 결과 저장
- `src/styles.css`: 기존 반응형 디자인

## 동작

환경 목록, 상태, 진단 이력은 백엔드에서 불러옵니다.
환경 생성 및 모의 진단 실행은 SQLite에 저장되어 새로고침 이후에도 유지됩니다.
네트워크 토폴로지 및 진단은 실제 환경에 대한 검사가 아닌 예시 모델입니다.
