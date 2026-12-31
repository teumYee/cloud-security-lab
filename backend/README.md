# Django Backend

Cloud Security Lab의 로컬 모의 실습 REST API입니다.
Django 5.2 LTS, Python 3.10 이상, SQLite를 사용합니다.

## 실행 (Windows PowerShell)

저장소 루트에서 실행합니다.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

최초 마이그레이션에서 기존 화면의 예시 환경 2개와 진단 이력 1개를 저장합니다.
이후 생성한 데이터는 `db.sqlite3`에 저장되며 서버 재실행 시 유지됩니다.

별도 터미널에서 프론트엔드를 실행합니다.

```powershell
cd frontend
npm install
npm run dev
```

## API

| Method | URL | Description |
| --- | --- | --- |
| GET | /api/health/ | 서버 상태 |
| GET | /api/bootstrap/ | 환경, 진단, 시나리오, 템플릿 조회 및 CSRF 쿠키 |
| GET | /api/labs/ | 실습 환경 목록 |
| POST | /api/labs/ | 실습 환경 생성 (name, template, region) |
| PATCH | /api/labs/{id}/status/ | 환경 상태 설정 (status) |
| GET | /api/runs/ | 모의 진단 목록 |
| POST | /api/runs/ | 모의 진단 생성 (labId, scenarioId) |

Vite가 /api 요청을 로컬 Django 서버에 전달합니다.
변경 요청에는 CSRF 토큰이 필요합니다.
템플릿, 시나리오, 발견 사항은 서버의 정적 예시 데이터입니다.
실습 환경과 진단 이력은 Django ORM으로 관리합니다.

## 검증

```powershell
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run
.\.venv\Scripts\python.exe manage.py test
```

선택적으로 관리자 계정을 생성할 수 있습니다.

```powershell
.\.venv\Scripts\python.exe manage.py createsuperuser
```

관리자 페이지는 <http://127.0.0.1:8000/admin/> 입니다.

## 범위

실제 AWS API, 스캔, 클라우드 리소스 배포, 사용자별 데이터 격리는 구현하지
않았습니다. 현재 API는 단일 사용자 로컬 개발용으로 인증 없이 작동하므로
외부에 공개하지 마세요. 운영 배포 시 인증·권한, 보안 설정, 데이터베이스
및 감사 로그 설계를 추가해야 합니다.
