# Cloud Security Lab

클라우드 환경의 네트워크 및 보안 구조를 직접 구축하고
취약점이 발생하는 과정을 이해하기 위한 개인 실습 프로젝트입니다.

## Goal

- 네트워크 및 Linux 기초 학습
- AWS VPC 기반 네트워크 구성
- Public / Private Subnet 분리
- Web / DB 서버 구축 및 접근제어
- 취약 웹 애플리케이션 구축
- 웹 취약점 분석 및 보안진단
- 실습 과정 및 트러블슈팅 문서화

## Architecture

추후 작성

## Labs

- [ ] Network Basics
- [ ] Linux Basics
- [ ] AWS VPC
- [ ] Web / DB Architecture
- [ ] Vulnerable Web Application
- [ ] Security Testing

## AWS Security Bulletin Discussion Digest

GitHub Actions checks the official AWS Security Bulletins RSS feed every six
hours and adds new bulletins to one daily GitHub Discussion. It checks existing
Discussions and Issues by source URL to avoid reposting alerts.

Enable Discussions in the repository settings and keep a `general` category
available. The workflow uses the automatically provided `GITHUB_TOKEN` with
`discussions: write` and `issues: read` permissions. No webhook URL or extra
secret is required. Run it from **Actions > AWS Security Bulletin Discussion
Digest > Run workflow**.

The first run skips bulletins already posted as Issues. Each daily Discussion
contains new bulletin summaries and source links; review the AWS notice for
affected services and remediation details. Existing Issues are left unchanged;
the workflow does not migrate or close them.

## Lab Portal

- [React frontend](frontend/README.md)
- [Django backend](backend/README.md)

The portal uses simulated lab data and a local SQLite database.
