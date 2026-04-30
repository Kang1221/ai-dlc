# Execution Plan — 빵집 테이블오더 서비스

## Detailed Analysis Summary

### Change Impact Assessment
- **User-facing changes**: Yes — 고객 주문 UI, 관리자 대시보드 신규 구축
- **Structural changes**: Yes — 전체 시스템 아키텍처 신규 설계 (모노레포, 3개 프로젝트)
- **Data model changes**: Yes — 매장, 테이블, 메뉴, 주문, 세션 등 전체 데이터 모델 신규
- **API changes**: Yes — REST API 전체 신규 설계
- **NFR impact**: Yes — 실시간 통신(SSE), JWT 인증, 보안 규칙(SECURITY-01~15)

### Risk Assessment
- **Risk Level**: Medium — 신규 프로젝트이므로 기존 시스템 영향 없음, 다만 복잡도가 높음
- **Rollback Complexity**: Easy — Greenfield 프로젝트
- **Testing Complexity**: Moderate — SSE 실시간 통신, 세션 관리, 멀티 매장 테스트 필요

---

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph INCEPTION["INCEPTION PHASE"]
        WD["Workspace Detection<br/>COMPLETED"]
        RA["Requirements Analysis<br/>COMPLETED"]
        US["User Stories<br/>COMPLETED"]
        WP["Workflow Planning<br/>COMPLETED"]
        AD["Application Design<br/>EXECUTE"]
        UG["Units Generation<br/>SKIP"]
    end

    subgraph CONSTRUCTION["CONSTRUCTION PHASE"]
        FD["Functional Design<br/>EXECUTE"]
        NFRA["NFR Requirements<br/>EXECUTE"]
        NFRD["NFR Design<br/>EXECUTE"]
        ID["Infrastructure Design<br/>SKIP"]
        CG["Code Generation<br/>EXECUTE"]
        BT["Build and Test<br/>EXECUTE"]
    end

    Start --> WD
    WD --> RA
    RA --> US
    US --> WP
    WP --> AD
    AD --> FD
    FD --> NFRA
    NFRA --> NFRD
    NFRD --> CG
    CG --> BT
    BT --> End(["Complete"])

    style WD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style US fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style WP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style AD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style UG fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style FD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style NFRA fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style NFRD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style CG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BT fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style INCEPTION fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style CONSTRUCTION fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

### Text Alternative
```
INCEPTION PHASE:
  Workspace Detection    [COMPLETED]
  Requirements Analysis  [COMPLETED]
  User Stories           [COMPLETED]
  Workflow Planning      [COMPLETED]
  Application Design     [EXECUTE]
  Units Generation       [SKIP]

CONSTRUCTION PHASE:
  Functional Design      [EXECUTE]
  NFR Requirements       [EXECUTE]
  NFR Design             [EXECUTE]
  Infrastructure Design  [SKIP]
  Code Generation        [EXECUTE]
  Build and Test         [EXECUTE]
```

---

## Phases to Execute

### INCEPTION PHASE
- [x] Workspace Detection (COMPLETED)
- [x] Requirements Analysis (COMPLETED)
- [x] User Stories (COMPLETED)
- [x] Workflow Planning (COMPLETED)
- [ ] Application Design - **EXECUTE**
  - **Rationale**: 신규 프로젝트로 컴포넌트 구조, 서비스 레이어, API 설계가 필요함. 백엔드(FastAPI), 프론트엔드(Next.js x2)의 컴포넌트와 메서드 정의 필요.
- [ ] Units Generation - **SKIP**
  - **Rationale**: 단일 유닛으로 충분. 백엔드 API + 프론트엔드 2개가 하나의 통합 유닛으로 구현 가능. 소규모 매장(1~10 테이블) 대상이므로 마이크로서비스 분리 불필요.

### CONSTRUCTION PHASE
- [ ] Functional Design - **EXECUTE**
  - **Rationale**: 데이터 모델(매장, 테이블, 메뉴, 주문, 세션), 비즈니스 로직(주문 상태 4단계, 세션 라이프사이클), API 엔드포인트 상세 설계 필요.
- [ ] NFR Requirements - **EXECUTE**
  - **Rationale**: 실시간 통신(SSE), JWT 인증, bcrypt 해싱, 보안 규칙(SECURITY-01~15) 등 비기능 요구사항이 다수 존재.
- [ ] NFR Design - **EXECUTE**
  - **Rationale**: NFR Requirements에서 도출된 패턴을 구체적인 설계로 반영 필요 (SSE 구현 패턴, 인증 미들웨어, 보안 헤더 등).
- [ ] Infrastructure Design - **SKIP**
  - **Rationale**: 배포 환경이 아직 미정(로컬 개발 우선). AWS 클라우드 배포는 추후 결정. 현재는 로컬 개발 환경 구성에 집중.
- [ ] Code Generation - **EXECUTE** (ALWAYS)
  - **Rationale**: 실제 코드 구현 필요.
- [ ] Build and Test - **EXECUTE** (ALWAYS)
  - **Rationale**: 빌드 및 테스트 지침 필요.

### OPERATIONS PHASE
- [ ] Operations - **PLACEHOLDER**
  - **Rationale**: 향후 배포/모니터링 워크플로우 확장 예정.

---

## Success Criteria
- **Primary Goal**: 빵집 매장 내 테이블오더 서비스 MVP 구현
- **Key Deliverables**:
  - FastAPI 백엔드 (REST API + SSE)
  - Next.js 고객용 앱 (메뉴 조회, 장바구니, 주문)
  - Next.js 관리자용 앱 (주문 모니터링, 테이블/메뉴 관리)
  - SQLite 데이터베이스 스키마
  - 단위 테스트
- **Quality Gates**:
  - 모든 API 엔드포인트 동작 확인
  - SSE 실시간 주문 업데이트 동작 확인
  - JWT 인증 흐름 동작 확인
  - SECURITY 규칙 준수 확인

## Extension Compliance
| Extension | Status |
|---|---|
| Security Baseline (SECURITY-01~15) | Enabled — 모든 단계에서 적용 |
