# Bolerish 디자인 시스템: 규칙 기계 검증 가능성 분석

표기:

- 분류는 타입 / 린트 / 런타임 / 불가(검증 불가)입니다.
- `†`는 검증자가 분류를 바꾼 규칙, `+`는 누락 규칙을 추가한 것입니다.
- 현재 검증은 충족 / 부분 / 없음이고, 구현만 있고 테스트가 없으면 없음입니다.
- 효과는 상 / 중 / 하입니다. 노력은 S / M / L입니다.
- 두 검증자가 충돌하면 파일 근거가 구체적인 쪽을 따랐습니다.
- 공유 메커니즘 코드는 3절 상단 표에 정의했습니다.

## 1. 요약

총 606개입니다. 원본 562개에서 4개를 제거(gradient-22, voice-and-tone-10, design-token-23, writing-19)하고 48개를 추가했습니다.

| 분류      | 개수 | 비율  |
| --------- | ---- | ----- |
| 타입      | 43   | 7.1%  |
| 린트      | 248  | 40.9% |
| 런타임    | 196  | 32.3% |
| 검증 불가 | 119  | 19.6% |

| 현재 검증 | 개수 | 비율  |
| --------- | ---- | ----- |
| 충족      | 23   | 3.8%  |
| 부분      | 265  | 43.7% |
| 없음      | 318  | 52.5% |

| 토픽           | 규칙 | 타입 | 린트 | 런타임 | 불가 | 충족 | 부분 | 없음 |
| -------------- | ---- | ---- | ---- | ------ | ---- | ---- | ---- | ---- |
| gradient       | 26   | 2    | 9    | 14     | 1    | 1    | 17   | 8    |
| iconography    | 23   | 1    | 12   | 6      | 4    | 0    | 8    | 15   |
| layout         | 28   | 1    | 14   | 7      | 6    | 0    | 10   | 18   |
| color          | 69   | 2    | 35   | 20     | 12   | 10   | 41   | 18   |
| motion         | 29   | 2    | 12   | 10     | 5    | 1    | 10   | 18   |
| state          | 78   | 5    | 35   | 29     | 9    | 0    | 35   | 43   |
| feedback       | 44   | 8    | 11   | 17     | 8    | 1    | 23   | 20   |
| radius         | 23   | 3    | 7    | 9      | 4    | 1    | 5    | 17   |
| voice-and-tone | 26   | 0    | 16   | 1      | 9    | 0    | 1    | 25   |
| design-token   | 26   | 3    | 19   | 1      | 3    | 1    | 9    | 16   |
| spacing        | 49   | 1    | 20   | 11     | 17   | 1    | 12   | 36   |
| typography     | 38   | 6    | 17   | 12     | 3    | 2    | 19   | 17   |
| elevation      | 28   | 1    | 10   | 10     | 7    | 0    | 13   | 15   |
| overview       | 49   | 7    | 10   | 20     | 12   | 0    | 21   | 28   |
| accessibility  | 52   | 1    | 14   | 27     | 10   | 5    | 38   | 9    |
| writing        | 18   | 0    | 7    | 2      | 9    | 0    | 3    | 15   |
| 합계           | 606  | 43   | 248  | 196    | 119  | 23   | 265  | 318  |

핵심 관찰:

- 타입과 린트로 정적 검증이 가능한 규칙이 291개(48%)입니다. 그런데 린트는 color/typography/spacing 3개 정책 그룹만 다룹니다. radius, shadow, z-index, motion, size, opacity는 비어 있습니다.
- 기존 린트는 literal만 봅니다. `colorVars.x` 같은 member 표현식, `var(--x, 폴백)`, 템플릿 리터럴, shorthand는 통과합니다. 토큰의 출처와 역할은 사실상 미검증입니다.
- 런타임 규칙 196개 대부분은 소수의 공통 하네스(상태 매트릭스, 팝업 계약, 레이아웃 인스펙터, reduced-motion sweep)로 묶입니다.
- 이미 어긋난 지점이 확인됐습니다(즉시 수정 후보).
  - `radio-group.tsx:25`는 비활성이 아닌 링에 `strokeDefault`를 씁니다.
  - `banner.tsx:27-30` 설명이 `fgSecondary` 대신 `opacity:0.82`로 흐려집니다.
  - `select.tsx:46`(hover에 `bgSurfacePressed`)과 `calendar.tsx:129`(hover에 `interactionPressed`)가 토큰을 오용합니다.
  - `sidebar.tsx:521`과 `global.css:102`는 reduced-motion 가드가 없습니다.
  - color 가이드의 "dark 보조 텍스트" 행이 EN/KR 모두 오기재입니다(silver, 실제는 `neutral350`).
  - `toast/Actions.tsx`의 Undo가 `toast.close`만 호출합니다.
  - `Progress value={null}`이 100%처럼 렌더됩니다.
  - 다크 테마에서 선택+비활성과 비선택+비활성의 배경색이 같습니다.

## 2. 토픽별 규칙

### gradient (26)

| ID           | 규칙                             | 분류   | 현재 검증 | 제안 메커니즘                                                                                                       | 노력 | 효과 |
| ------------ | -------------------------------- | ------ | --------- | ------------------------------------------------------------------------------------------------------------------- | ---- | ---- |
| gradient-01  | 일반 화면은 시맨틱 토큰 유지     | 린트   | 부분      | GRAD: backgroundImage/background/mask* gradient 리터럴 보고→gradient.props() 유도. createTheme 검사는 오탐이라 제외 | M    | 중   |
| gradient-02  | 변하는 콘텐츠 배경에만 사용      | 린트†  | 없음      | gradient import를 선언 디렉터리에만 허용+colors 상수 2개 보고. 브랜드 타입은 기각                                   | S    | 중   |
| gradient-03  | radial 2색 블렌드                | 린트   | 부분      | 01이 수제 gradient를 막고 리다이렉트                                                                                | S    | 중   |
| gradient-04  | bgCanvas로 페이드                | 린트   | 부분      | 03과 동일. 마지막 stop 파싱은 비추천                                                                                | S    | 중   |
| gradient-05  | 긴 텍스트·입력은 veil/불투명     | 런타임 | 부분      | GRAD 스펙: 불투명 4조건, 아니면 픽셀 대비                                                                           | M    | 상   |
| gradient-06  | 컨테이너에만 적용                | 린트   | 없음      | GRAD JSX 검사(leaf/텍스트 컴포넌트, const 1-hop)                                                                    | M    | 중   |
| gradient-07  | 내부에 opacity·mask 금지         | 런타임 | 부분      | 자손 유효 opacity=1, mask none                                                                                      | M    | 중   |
| gradient-08  | action/error/selection 색 유지   | 런타임 | 부분      | 팔레트 전환 시 computed 불변(공회전 위험)                                                                           | M    | 하   |
| gradient-09  | 정확히 2색                       | 타입   | 충족      | 현행 유지                                                                                                           | S    | 하   |
| gradient-10  | veil은 bgCanvas                  | 린트   | 부분      | 수제 gradient에 `colorVars.bgCanvas` 보간 존재 술어                                                                 | S    | 중   |
| gradient-11  | 하단이 캔버스로 이어짐           | 런타임 | 부분      | 하단 밴드 대 프로브 bgCanvas(모서리 제외)                                                                           | S    | 중   |
| gradient-12  | 텍스트 4.5:1                     | 런타임 | 부분      | 글리프 박스 픽셀 최소 대비, 체커 export                                                                             | L    | 상   |
| gradient-13  | 큰 텍스트 3:1                    | 런타임 | 부분      | 12에서 크기·굵기로 임계 선택                                                                                        | S    | 중   |
| gradient-14  | 최밝·최암 위치 대비              | 런타임 | 부분      | 컨테이너 휘도 극값 대비(위치 독립)                                                                                  | M    | 상   |
| gradient-15  | 장식이 포인터를 가로채지 않음    | 런타임 | 부분      | 범용 elementFromPoint 프로브                                                                                        | S    | 중   |
| gradient-16  | 편집엔 불투명 표면               | 런타임 | 부분      | 조상 체인 불투명 확인                                                                                               | M    | 중   |
| gradient-17  | reduced-transparency에서 제거    | 런타임 | 없음      | 에뮬 후 background-image none+bgCanvas                                                                              | S    | 상   |
| gradient-18  | forced-colors에서 제거           | 런타임 | 없음      | Canvas 프로브와 비교                                                                                                | S    | 상   |
| gradient-19  | 배경 모션은 선택                 | 불가   | 없음      | animation none 단언만                                                                                               | S    | 하   |
| gradient-20  | 배경 모션 reduced-motion         | 런타임 | 부분      | MOTION                                                                                                              | S    | 중   |
| gradient-21  | Card 불투명                      | 런타임 | 부분      | 예제 렌더 후 alpha255                                                                                               | S    | 중   |
| gradient-23  | props 한 번만 spread             | 린트   | 부분      | GRAD 중복 spread·literal className 금지                                                                             | S    | 중   |
| gradient-24  | colors 순서                      | 타입   | 없음      | `{accent, glow}` 이름 API(추가형)                                                                                   | M    | 하   |
| gradient-25+ | 나머지는 토큰, 동적은 콘텐츠 2색 | 린트   | 부분      | 기존 토큰 룰을 예제에 적용                                                                                          | S    | 중   |
| gradient-26+ | color-mix 미지원 폴백            | 런타임 | 없음      | @supports 실패 시 none·bgCanvas                                                                                     | S    | 중   |
| gradient-27+ | 수제 gradient도 역할색 유지      | 린트   | 없음      | 01이 커버                                                                                                           | S    | 하   |

### iconography (23)

| ID              | 규칙                               | 분류   | 현재 검증 | 제안 메커니즘                                | 노력 | 효과 |
| --------------- | ---------------------------------- | ------ | --------- | -------------------------------------------- | ---- | ---- |
| iconography-01  | 익숙한 심볼 일관                   | 불가   | 없음      | 04 인벤토리로 검토 지점 제공                 | S    | 하   |
| iconography-02  | 모호하면 텍스트 병기               | 불가   | 없음      | 아이콘 전용 버튼 warn                        | M    | 하   |
| iconography-03  | /ssr에서 import                    | 린트   | 없음      | no-restricted-imports, sidebar 위반 수정     | S    | 중   |
| iconography-04  | 기존 Phosphor 우선·타 세트 금지    | 린트   | 없음      | 카탈로그 인벤토리 테스트, 타 라이브러리 금지 | M    | 중   |
| iconography-05  | 같은 역할 같은 아이콘              | 린트†  | 없음      | statusIcons 공유+importNames 제한            | S    | 하   |
| iconography-06  | 같은 weight                        | 린트   | 없음      | ICON(weight)                                 | S    | 하   |
| iconography-07  | sizeVars.icon* 사용                | 린트   | 부분      | ICON(size 리터럴), 위반 6건                  | M    | 중   |
| iconography-08  | 시각 크기와 타깃 분리              | 런타임 | 부분      | axe를 비Default 예제로 확장                  | M    | 하   |
| iconography-09  | 아이콘 전용은 size=icon            | 린트   | 부분      | ICON icon-button                             | M    | 중   |
| iconography-10  | 아이콘 전용 이름 필수              | 타입   | 부분      | shape·AttachmentAction에도 이름 요구         | M    | 상   |
| iconography-11  | 장식은 aria-hidden                 | 린트   | 부분      | ICON(조상 래퍼 예외, fixer)                  | M    | 중   |
| iconography-12  | Tooltip이 이름을 대체 못함         | 린트   | 부분      | ICON을 *Trigger로 일반화                     | S    | 중   |
| iconography-13  | Toast 아이콘 첫 줄 정렬            | 런타임 | 없음      | 긴 description 픽스처 기하                   | M    | 중   |
| iconography-14  | Toast 닫기 첫 줄·inline-end        | 런타임 | 없음      | 13 스펙에 rtl 추가                           | S    | 중   |
| iconography-15  | 줄바꿈 시 중앙 이동 금지           | 런타임 | 없음      | 0/1/여러 줄 오프셋 동일                      | S    | 중   |
| iconography-16  | 같은 액션 같은 아이콘              | 불가   | 없음      | 역할 레지스트리                              | M    | 하   |
| iconography-17  | 파일 아이콘은 장식                 | 린트   | 없음      | ICON aria-hidden                             | S    | 중   |
| iconography-18  | more-actions는 이름 있는 메뉴 버튼 | 린트†  | 부분      | DotsThree* 조상 확인                         | S    | 하   |
| iconography-19  | 장식은 포커스·클릭 불가            | 린트   | 부분      | ICON(onClick/tabIndex/role)                  | S    | 하   |
| iconography-20  | 의미 아이콘은 자체 이름            | 린트   | 없음      | ICON(hidden 또는 role=img+이름)              | S    | 하   |
| iconography-21+ | 일관성 범위(화면 대 전체) 확정     | 불가   | 없음      | 범위 결정 후 설계                            | S    | 하   |
| iconography-22+ | 중앙 이동 금지의 적용 범위         | 런타임 | 없음      | 범위 명시 후 15 확장                         | S    | 하   |
| iconography-23+ | 글리프 크기·히트 영역 분리         | 런타임 | 없음      | svg=토큰, 컨트롤≥24px                        | S    | 하   |

### layout (28)

| ID         | 규칙                        | 분류   | 현재 검증 | 제안 메커니즘                                                 | 노력 | 효과 |
| ---------- | --------------------------- | ------ | --------- | ------------------------------------------------------------- | ---- | ---- |
| layout-01  | 과업별 그룹화               | 불가   | 없음      | 체크리스트                                                    | S    | 하   |
| layout-02  | Item 선택                   | 불가   | 없음      | Item 밖 ItemTitle 사용 린트                                   | S    | 중   |
| layout-03  | Field 사용                  | 린트   | 부분      | FIELD: FieldLabel류가 Field 밖이면 보고, 무이름 컨트롤은 warn | M    | 중   |
| layout-04  | Card 선택                   | 불가   | 없음      | 수제 패널 휴리스틱(warn)                                      | S    | 중   |
| layout-05  | Popover/Dropdown 선택       | 린트†  | 없음      | 수제 role=menu/listbox 금지                                   | S    | 하   |
| layout-06  | Dialog/Drawer 선택          | 린트   | 부분      | 네이티브 dialog·aria-modal 금지                               | M    | 중   |
| layout-07  | Table 선택                  | 린트   | 부분      | 네이티브 table 금지(MarkdownElements 예외)                    | S    | 중   |
| layout-08  | 콘텐츠 폭은 토큰            | 린트   | 없음      | GRP size(width/min/max), triage 후 warn                       | M    | 중   |
| layout-09  | 좁은 화면에서 폭 내 수용    | 런타임 | 부분      | LAYOUT를 Default 예제 320/390/768에                           | M    | 상   |
| layout-10  | 관계 간격                   | 린트   | 부분      | 현행 유지(역할 선택은 ROLE)                                   | S    | 중   |
| layout-11  | 페이지 컨테이너 3요소       | 린트   | 없음      | `layoutStyles.page` export(추가형)                            | M    | 중   |
| layout-12  | 페이지 padding 반응형       | 린트   | 없음      | pageGutter 반응형 토큰화+TOKT                                 | M    | 하   |
| layout-13  | content*는 컴포넌트 폭 전용 | 린트   | 없음      | 페이지 셸 패턴 warn(오탐 예상)                                | M    | 하   |
| layout-14  | Item 첫 baseline 정렬       | 런타임 | 없음      | 제로 사이즈 프로브로 baseline 비교                            | M    | 중   |
| layout-15  | Checkbox 첫 줄 정렬         | 린트†  | 없음      | Field에 Checkbox+FieldContent인데 horizontal 아님             | S    | 중   |
| layout-16  | 수동 padding 불필요         | 타입   | 부분      | TextPartStyles 거부(XSTY, breaking)                           | L    | 중   |
| layout-17  | 보조 액션은 다음 줄·메뉴    | 런타임 | 없음      | 컨테이너 내 수용만 확인(wrap/menu 선택은 불가)                | M    | 중   |
| layout-18  | 주요 액션 가시              | 런타임 | 없음      | data-variant 추가+actionability(trial click)                  | M    | 중   |
| layout-19  | 고정 height 지양            | 린트   | 없음      | LAYOUT 클립 감지가 주력                                       | S    | 하   |
| layout-20  | overflow 폭 지양            | 런타임 | 부분      | LAYOUT 요소 레벨 감지(제외목록)                               | M    | 상   |
| layout-21  | 가로 스크롤 지양            | 린트   | 없음      | overflowX auto/scroll warn                                    | S    | 하   |
| layout-22  | 파일 행은 Item              | 불가   | 없음      | 02                                                            | S    | 하   |
| layout-23  | 비교는 Table                | 불가   | 없음      | 07                                                            | S    | 하   |
| layout-24  | 목록/표는 과업 기준         | 불가   | 없음      | 체크리스트                                                    | S    | 하   |
| layout-25  | 페이지/과업 제목 구분       | 린트   | 부분      | Card 안 Heading size=page 금지                                | M    | 하   |
| layout-26  | 라벨·컨트롤 정렬            | 런타임 | 부분      | 가로 baseline은 14 프로브                                     | M    | 하   |
| layout-27  | 설명·액션 줄바꿈            | 런타임 | 부분      | LAYOUT 320px 긴 ko/en                                         | M    | 중   |
| layout-28+ | 고정 폭 강제 금지(KR 전용)  | 린트   | 없음      | 08과 동일                                                     | S    | 중   |

### color (69)

| ID        | 규칙                           | 분류    | 현재 검증 | 제안 메커니즘                                                           | 노력 | 효과 |
| --------- | ------------------------------ | ------- | --------- | ----------------------------------------------------------------------- | ---- | ---- |
| color-01  | UI 색은 시맨틱 토큰            | 린트    | 부분      | shorthand·템플릿·var 폴백 검사, CI에서 checkCss, 파일 전역 disable 가드 | M    | 상   |
| color-02  | colorPalette 직접 참조 금지    | 린트    | 없음      | no-restricted-imports(barrel 포함)                                      | S    | 중   |
| color-03  | 외곽 배경은 bgCanvas           | 런타임  | 부분      | STATE sentinel 오버라이드(computed 비교는 light 동일값이라 공회전)      | S    | 중   |
| color-04  | bgSurface는 콘텐츠 표면        | 불가    | 없음      | 11                                                                      | S    | 하   |
| color-05  | bgSubtle은 그룹 구분           | 불가    | 부분      | 27                                                                      | S    | 하   |
| color-06  | bgRaised는 팝업                | 런타임  | 부분      | sentinel 변수 단독 변경                                                 | S    | 중   |
| color-07  | fgPrimary는 핵심               | 불가    | 부분      | 대비 테스트로 일부                                                      | S    | 하   |
| color-08  | fgSecondary는 보조             | 불가    | 부분      | 21·22+axe                                                               | S    | 하   |
| color-09  | 구분선은 strokeDefault         | 런타임  | 없음      | role=separator sentinel                                                 | S    | 하   |
| color-10  | 컨트롤 경계는 strokeControl    | 런타임  | 부분      | 컴파일 CSS 패턴 확대, radio-group:25 수정                               | M    | 상   |
| color-11  | 속성별 토큰 패밀리             | 린트    | 없음      | ROLE: 항상 위반인 방향만                                                | S    | 중   |
| color-12  | 액션 배경↔fgOnAction* 짝       | 린트    | 부분      | 단일 entry만(cross-entry는 axe)                                         | M    | 하   |
| color-13  | 오류엔 구체 설명               | 불가    | 없음      | describedby 해소 단언(FIELD)                                            | S    | 중   |
| color-14  | 실패 시 복구 메시지            | 불가    | 없음      | 실패 경로 E2E                                                           | S    | 하   |
| color-15  | 설명과 오류 색 구분            | 런타임  | 부분      | 오류/설명 computed color 비교                                           | M    | 중   |
| color-16  | 모드별 토큰 분기 금지          | 린트    | 부분      | no-mode-conditional-tokens                                              | S    | 중   |
| color-17  | 두 테마에 전 토큰 값           | 타입    | 부분      | `satisfies Record<keyof,unknown>`+dark parity                           | S    | 중   |
| color-18  | 실제 조합 4.5                  | 런타임  | 부분      | axe 헬퍼 export, incomplete 단언                                        | M    | 상   |
| color-19  | 색 외 신호 병행                | 불가    | 부분      | forced-colors 상태 차이 단언                                            | M    | 중   |
| color-20  | fgTertiary는 보조              | 불가    | 부분      | 없음                                                                    | S    | 하   |
| color-21  | fgDisabled는 비활성 전용       | 린트    | 없음      | ROLE 컨텍스트+런타임 스캔                                               | M    | 상   |
| color-22  | 설명에 fgDisabled·opacity 금지 | 린트    | 없음      | 21 확장, banner 수정                                                    | S    | 중   |
| color-23  | 메뉴 그룹은 간격·라벨          | 불가    | 없음      | 09                                                                      | S    | 하   |
| color-24  | 선택·오류·포커스 경계 토큰     | 린트    | 부분      | state-tokens(strokeStrong 선택은 제외)                                  | M    | 중   |
| color-25  | 경계 3:1 렌더 확인             | 런타임  | 부분      | 컨트롤 border 비텍스트 대비 감사                                        | M    | 상   |
| color-26  | State 규칙 따름                | 불가    | 부분      | State 토픽 위임                                                         | S    | 하   |
| color-27  | bgSubtle≠선택                  | 런타임  | 부분      | STATE 프로브                                                            | M    | 중   |
| color-28  | near-black·Zinc 팔레트         | 린트†   | 없음      | 팔레트 수치 경계 TOKT                                                   | S    | 하   |
| color-29  | Palette 표=토큰                | 린트    | 없음      | DOCT: 역할 키로 표 파싱(EN·KR)                                          | M    | 중   |
| color-30  | dark 보조 텍스트 값            | 린트    | 없음      | 행 수정+29                                                              | S    | 중   |
| color-31  | primary 행 값                  | 린트    | 부분      | 29                                                                      | S    | 하   |
| color-32  | primary·progress 단색          | 린트    | 부분      | chroma 단위 테스트                                                      | S    | 하   |
| color-33  | 피드백은 해당 상태만           | 불가    | 부분      | 한 객체 톤 일치                                                         | M    | 하   |
| color-34  | 경계 값 문서 일치              | 린트    | 부분      | 29                                                                      | S    | 중   |
| color-35  | 텍스트 4.5                     | 린트    | 충족      | 매트릭스 보완                                                           | S    | 하   |
| color-36  | 경계 3:1                       | 린트    | 부분      | strokeStrong 추가                                                       | S    | 중   |
| color-37  | 토큰 소스에 색 리터럴 금지     | 린트    | 부분      | oklch 리터럴 스캔                                                       | S    | 중   |
| color-38  | palette:generate               | 린트    | 충족      | 없음                                                                    | S    | 하   |
| color-39  | 생성 파일 수정 금지            | 린트    | 충족      | 없음                                                                    | S    | 하   |
| color-40  | OKLCH·alpha 형식               | 린트    | 부분      | alpha%·이름 검사                                                        | S    | 하   |
| color-41  | gamut 거부                     | 린트    | 충족      | 없음                                                                    | S    | 하   |
| color-42  | palette:check 실행             | 린트    | 충족      | 없음                                                                    | S    | 하   |
| color-43  | JS 색 변환 미배포              | 린트    | 부분      | pack:check에 palette/ 부재                                              | S    | 하   |
| color-44  | 콘텐츠색은 gradient.props로    | 타입    | 부분      | 신규 장치 없음                                                          | S    | 하   |
| color-45  | 보호 토큰 재매핑 금지          | 불가    | 부분      | createTheme 리뷰                                                        | S    | 중   |
| color-46  | 컨테이너 gradient+불투명 카드  | 런타임  | 부분      | gradient 예제를 surface 픽스처에                                        | M    | 중   |
| color-47  | 직접 텍스트는 veil             | 런타임  | 부분      | GRAD 12·14                                                              | M    | 중   |
| color-48  | 텍스트 blur·fade 금지          | 런타임  | 부분      | filter none·opacity 1                                                   | S    | 하   |
| color-49  | 읽기 표면 불투명               | 런타임  | 부분      | bg* alpha1 TOKT                                                         | S    | 중   |
| color-50  | 변경 시 대비 재확인            | 런타임  | 부분      | veil 62% 핀                                                             | S    | 중   |
| color-51  | 본문·보조 대비                 | 린트    | 충족      | 없음                                                                    | S    | 하   |
| color-52  | 커스텀 테마·이미지 대비        | 린트†   | 없음      | check_theme(docs-mcp)+이미지 픽셀                                       | M    | 상   |
| color-53  | 장식 경계 페이드 금지          | 린트    | 없음      | 템플릿 color-mix 검사                                                   | M    | 하   |
| color-54  | 패널 불투명                    | 런타임  | 부분      | 헬퍼 export                                                             | S    | 하   |
| color-55  | 모달 backdrop                  | 런타임  | 충족      | 없음                                                                    | S    | 하   |
| color-56  | blur 시 폴백                   | 린트    | 부분      | blur-fallbacks 룰                                                       | M    | 중   |
| color-57  | 그룹은 bgSubtle 유지           | 런타임† | 부분      | sentinel 역할 매트릭스                                                  | S    | 중   |
| color-58  | 상태 역할 유지                 | 런타임  | 부분      | STATE                                                                   | M    | 중   |
| color-59  | progress·scrollbar 토큰        | 런타임† | 부분      | 57에 포함                                                               | S    | 하   |
| color-60  | 장식이 상태를 안 바꿈          | 런타임  | 부분      | gradient 예제 Tab→outline                                               | M    | 중   |
| color-61  | 피드백 12% 틴트                | 린트    | 충족      | 없음                                                                    | S    | 하   |
| color-62  | 피드백 전경 방향               | 린트    | 부분      | OKLCH L 테스트                                                          | S    | 하   |
| color-63  | 피드백 텍스트 4.5              | 린트    | 충족      | 없음                                                                    | S    | 하   |
| color-64  | 라이트 순백 캔버스             | 린트    | 부분      | neutral900 동치                                                         | S    | 하   |
| color-65  | destructive 참조값             | 런타임  | 충족      | 37                                                                      | S    | 하   |
| color-66  | destructive 4.5는 테마 조정    | 린트    | 없음      | 52 옵션                                                                 | S    | 하   |
| color-67+ | gradient는 컨테이너에만        | 린트    | 없음      | GRAD                                                                    | S    | 하   |
| color-68+ | 다크 bgSubtle=bgRaised         | 린트    | 없음      | 29                                                                      | S    | 하   |
| color-69+ | 다크 선택 경계 strokeStrong    | 린트    | 없음      | 문서·구현 확정 후 24                                                    | S    | 하   |

### motion (29)

| ID         | 규칙                        | 분류   | 현재 검증 | 제안 메커니즘                                     | 노력 | 효과 |
| ---------- | --------------------------- | ------ | --------- | ------------------------------------------------- | ---- | ---- |
| motion-01  | 응답 대 전환 타이밍 선택    | 불가   | 없음      | 02·05                                             | S    | 하   |
| motion-02  | 시간·easing은 motionVars    | 린트   | 없음      | GRP motion(shorthand 토큰화, skeleton·toast 정리) | M    | 상   |
| motion-03  | hover/press는 durationFast  | 린트   | 없음      | paint-only transition 짝(opacity 제외)            | M    | 중   |
| motion-04  | 일반 전환 durationNormal    | 불가   | 없음      | 02 멤버십만                                       | S    | 하   |
| motion-05  | Dialog·Drawer durationSlow  | 런타임 | 없음      | on 모드 열린 상태 computed                        | S    | 중   |
| motion-06  | 로딩은 durationLoading      | 린트   | 없음      | infinite+token 짝, reduce 분기                    | M    | 중   |
| motion-07  | 상태 변경 easingStandard    | 린트   | 없음      | paint-only warn                                   | S    | 하   |
| motion-08  | 진입 Enter/퇴장 Exit        | 린트   | 없음      | starting/ending-style 키만                        | S    | 하   |
| motion-09  | 컴포넌트 모션 override 금지 | 타입   | 부분      | XSTY: nested 값 거부 포함(breaking)               | M    | 중   |
| motion-10  | 소형 팝업 120ms             | 런타임 | 부분      | 6개 팝업 표+토큰 핀                               | S    | 중   |
| motion-11  | 클릭 트리거 즉시 열림       | 런타임 | 없음      | page.clock 설치 후 visible(검증 필요)             | S    | 하   |
| motion-12  | Tooltip 150ms               | 런타임 | 충족      | 없음                                              | S    | 하   |
| motion-13  | hover 지연 흉내 금지        | 린트   | 없음      | 02에 지연 속성 포함                               | S    | 하   |
| motion-14  | reduced-motion 준수         | 런타임 | 부분      | MOTION sweep(양성 대조군)                         | M    | 상   |
| motion-15  | 감소 모션에서도 상태 유지   | 린트†  | 부분      | reduce 블록 내 display none 금지                  | S    | 하   |
| motion-16  | 명시 on만 OS override       | 런타임 | 부분      | 3모드 sweep, 미가드 2곳 수정                      | M    | 상   |
| motion-17  | 강조용 루프 금지            | 린트   | 없음      | infinite는 로딩 토큰만                            | S    | 중   |
| motion-18  | scale 흐림 대안             | 불가   | 없음      | 리뷰                                              | S    | 하   |
| motion-19  | 로딩 후 장식 대기 금지      | 불가†  | 없음      | actionability만                                   | S    | 하   |
| motion-20  | 배경 모션 reduce            | 런타임 | 부분      | 14                                                | S    | 중   |
| motion-21  | 스타일시트로 OS 준수        | 런타임 | 부분      | 대조쌍(reduce 대 일반)                            | S    | 중   |
| motion-22  | data-bolerish-motion 값     | 타입   | 부분      | HTMLAttributes 증강+setter                        | S    | 중   |
| motion-23  | 속성 제거 시 OS 따름        | 런타임 | 부분      | 16 속성 제거 모드                                 | S    | 하   |
| motion-24  | 모션 UI는 앱 소유           | 불가   | 없음      | 문서                                              | S    | 하   |
| motion-25  | on 기본값 금지              | 린트   | 없음      | "on" 리터럴 금지                                  | S    | 중   |
| motion-26  | JS 스크롤·VT도 동일         | 린트   | 없음      | resolveMotion()+smooth 린트                       | M    | 중   |
| motion-27+ | off는 OS 무관 제거          | 런타임 | 부분      | sweep 4번째 모드                                  | S    | 하   |
| motion-28+ | 기존 reduce 블록·가드 유지  | 린트   | 없음      | 소비 코드 삭제 보고                               | S    | 하   |
| motion-29+ | 폴백은 durationInstant      | 린트   | 없음      | 02                                                | S    | 하   |

### state (78)

| ID        | 규칙                          | 분류   | 현재 검증 | 제안 메커니즘                                          | 노력 | 효과 |
| --------- | ----------------------------- | ------ | --------- | ------------------------------------------------------ | ---- | ---- |
| state-01  | 응답·선택·결과 토큰 분리      | 린트   | 없음      | ROLE 컨텍스트 매니페스트(순방향, 기존 위반 7건 선정리) | L    | 상   |
| state-02  | hover는 interactionHover      | 린트   | 없음      | ROLE(Link·highlighted 예외)                            | S    | 상   |
| state-03  | press는 interactionPressed    | 린트   | 없음      | ROLE :active                                           | S    | 상   |
| state-04  | 포커스는 strokeFocus          | 린트   | 부분      | ROLE(var 별칭, outline 템플릿)                         | M    | 중   |
| state-05  | 선택은 bgSelected             | 린트   | 없음      | 명시 selector만, warn                                  | S    | 중   |
| state-06  | 선택에 비색상 표시            | 런타임 | 없음      | 배경 투명화 후 차이 확인                               | M    | 중   |
| state-07  | 비활성은 fgDisabled           | 린트   | 없음      | ROLE(:not(:disabled) 파서)                             | S    | 중   |
| state-08  | 비활성은 disabled 속성도      | 런타임 | 없음      | 컴포넌트별 순방향 단언                                 | S    | 상   |
| state-09  | 대기엔 텍스트+Spinner         | 타입   | 없음      | PEND                                                   | M    | 상   |
| state-10  | 교정 입력엔 FieldError        | 런타임 | 부분      | FIELD 헬퍼                                             | S    | 중   |
| state-11  | Pressed는 press에만           | 린트   | 없음      | ROLE(calendar:129 위반)                                | S    | 상   |
| state-12  | flat 대 raised 선택           | 린트   | 없음      | 문서 정정 후 shadow 동반 규칙                          | M    | 중   |
| state-13  | 선택에 hover 배경 금지        | 린트   | 없음      | 05                                                     | S    | 중   |
| state-14  | 시맨틱 props 우선             | 린트   | 없음      | 제한적(스프레드 면제)                                  | M    | 하   |
| state-15  | 비활성은 클릭 불가            | 런타임 | 없음      | 실제 클릭 핸들러 0회                                   | S    | 상   |
| state-16  | 중복 제출 방지                | 타입   | 없음      | PEND                                                   | M    | 상   |
| state-17  | outline 속성 동반             | 린트   | 부분      | 호출 단위 완결성, shorthand 파싱                       | M    | 상   |
| state-18  | 선택↔aria 연결                | 런타임 | 부분      | 컴포넌트별 순방향 단언                                 | M    | 중   |
| state-19  | pending엔 aria-busy           | 타입   | 없음      | PEND                                                   | M    | 중   |
| state-20  | 오류는 aria-invalid           | 런타임 | 부분      | DOM 불변식+InputGroup                                  | S    | 중   |
| state-21  | describedby 연결              | 런타임 | 없음      | 커스텀 axe 규칙                                        | S    | 상   |
| state-22  | 5상태×2테마 확인              | 런타임 | 부분      | STATE 하네스                                           | L    | 상   |
| state-23  | 선택+포커스                   | 런타임 | 부분      | STATE 셀                                               | S    | 중   |
| state-24  | 비활성 이유 설명              | 불가   | 없음      | warn 휴리스틱(노이즈 큼)                               | S    | 하   |
| state-25  | interaction* 사용처           | 린트   | 없음      | ROLE 순방향표                                          | S    | 중   |
| state-26  | 상태색은 반투명               | 린트   | 없음      | alpha 범위 TOKT                                        | S    | 중   |
| state-27  | 채움 위 Solid 레이어          | 린트   | 없음      | 문서 모순 해결 후(76)                                  | S    | 하   |
| state-28  | Feedback 톤 일관              | 린트   | 부분      | suffix 일치                                            | S    | 하   |
| state-29  | 포인터 상태와 결과 분리       | 린트   | 없음      | Feedback은 hover 금지                                  | S    | 하   |
| state-30  | 포커스 복귀 시 선택 유지      | 런타임 | 부분      | STATE 셀                                               | S    | 중   |
| state-31  | 액션 Button, 선택 Toggle      | 린트   | 없음      | `<Button aria-pressed>` 보고                           | S    | 중   |
| state-32  | 색만으로 상태 전달 금지       | 런타임 | 없음      | 컴포넌트별 단언+FIELD                                  | M    | 상   |
| state-33  | 역할로 토큰 선택              | 린트   | 부분      | 팔레트 import 금지                                     | S    | 중   |
| state-34  | selection≠drop 토큰           | 린트   | 부분      | 이름 휴리스틱 warn                                     | S    | 하   |
| state-35  | interactionSelected 유지      | 타입   | 부분      | 키·값 스냅샷                                           | S    | 하   |
| state-36  | content 역할 짝               | 린트   | 부분      | 금지 짝만                                              | S    | 하   |
| state-37  | quiet group 역할              | 린트   | 부분      | 05 목록                                                | S    | 하   |
| state-38  | 그룹 라벨                     | 타입†  | 없음      | aria-label 필수화(breaking)                            | M    | 하   |
| state-39  | floating 역할                 | 린트   | 부분      | 금지 방향만                                            | S    | 하   |
| state-40  | popup 포커스는 컴포넌트 소유  | 런타임 | 부분      | 기존 스펙 유지                                         | S    | 하   |
| state-41  | flat selection 역할           | 린트   | 부분      | 금지 짝                                                | S    | 하   |
| state-42  | raised selection+shadow       | 린트   | 부분      | 문서 정정 후 shadow 동반                               | S    | 중   |
| state-43  | raised는 bgSubtle 안          | 런타임 | 부분      | 조상 배경 sentinel                                     | S    | 하   |
| state-44  | drop area 역할                | 린트   | 부분      | 금지 짝                                                | S    | 하   |
| state-45  | drop 결과 설명                | 불가   | 없음      | 텍스트 존재 단언                                       | S    | 하   |
| state-46  | insertion line 두께           | 린트   | 부분      | focusRing 토큰                                         | S    | 하   |
| state-47  | insertion line 라벨           | 불가   | 없음      | 텍스트 존재 단언                                       | S    | 하   |
| state-48  | Tabs·ToggleGroup 선택면 공유  | 린트†  | 없음      | 컴파일 CSS 토큰 동일성                                 | S    | 하   |
| state-49  | Tabs 대 ToggleGroup 의미      | 런타임 | 부분      | ToggleGroup 키보드 스펙                                | S    | 하   |
| state-50  | soft Toggle 선택면            | 린트†  | 부분      | 문서 정정+컴파일 CSS 토큰                              | S    | 중   |
| state-51  | 선택 유지(hover·press)        | 런타임 | 부분      | STATE 셀                                               | S    | 상   |
| state-52  | 반투명 레이어                 | 런타임 | 부분      | ::after 배경=토큰                                      | S    | 중   |
| state-53  | press가 hover보다 강함        | 린트   | 부분      | alpha 단조 TOKT                                        | S    | 중   |
| state-54  | 포커스는 오류 경계 유지       | 런타임 | 부분      | STATE 셀                                               | S    | 중   |
| state-55  | 비활성 hover/press 차단       | 런타임 | 없음      | STATE 셀                                               | S    | 중   |
| state-56  | 비활성도 선택 유지            | 런타임 | 부분      | 디자인 결정+77                                         | S    | 중   |
| state-57  | fgDisabled+opacity 금지       | 린트   | 없음      | disabled 컨텍스트 검사                                 | S    | 중   |
| state-58  | 금지 드롭 하이라이트 제거     | 런타임 | 없음      | DragExample 스펙                                       | M    | 하   |
| state-59  | 금지 신호·설명                | 불가   | 없음      | 텍스트 단언                                            | S    | 하   |
| state-60  | 앱도 금지 드롭 거부           | 불가   | 없음      | 소비자 reducer 테스트                                  | S    | 하   |
| state-61  | 드래그 소스 점선+Moving       | 런타임 | 없음      | DragExample 스펙                                       | S    | 하   |
| state-62  | 영역/선 구분                  | 런타임 | 없음      | 단일 삽입선 단언                                       | S    | 하   |
| state-63  | 소스에 포커스 링 금지         | 린트   | 없음      | strokeFocus는 focus 키에서만                           | S    | 하   |
| state-64  | 드래그 정책은 앱              | 불가   | 없음      | 문서                                                   | S    | 하   |
| state-65  | 드래그 대안                   | 불가†  | 없음      | 약한 린트                                              | S    | 하   |
| state-66  | 취소·완료 시 표시 제거        | 린트   | 없음      | onDragStart↔End 짝                                     | S    | 하   |
| state-67  | 외부 드래그 무시              | 런타임 | 없음      | DragExample 스펙                                       | S    | 하   |
| state-68  | primary hover 토큰            | 린트   | 부분      | 베이스↔hover 짝                                        | S    | 하   |
| state-69  | Segmented Tabs 경계           | 런타임 | 부분      | box-shadow 단언                                        | S    | 하   |
| state-70  | 기본·soft 선택 배경           | 린트†  | 부분      | 컴파일 CSS 토큰 동일성                                 | S    | 하   |
| state-71  | 포커스≠선택                   | 런타임 | 부분      | ToggleGroup 키보드                                     | S    | 하   |
| state-72  | 선택은 hover·포커스에도 보임  | 런타임 | 부분      | STATE 셀                                               | S    | 상   |
| state-73  | invalid는 포커스에도 경계     | 런타임 | 부분      | STATE 셀                                               | S    | 중   |
| state-74  | 필드 경계 토큰                | 린트   | 부분      | disabled borderColor만                                 | S    | 하   |
| state-75+ | 해제 시 레이어 소멸·선택 유지 | 런타임 | 없음      | down→up 셀                                             | S    | 하   |
| state-76+ | 가이드 모순 해소(Solid hover) | 불가   | 없음      | 문서 결정                                              | S    | 중   |
| state-77+ | 비활성 선택 시각 구분         | 런타임 | 없음      | 디자인 결정 후 셀                                      | S    | 중   |
| state-78+ | content 역할 구조·제목        | 불가   | 없음      | heading axe 근사                                       | S    | 하   |

### feedback (44)

| ID           | 규칙                            | 분류    | 현재 검증 | 제안 메커니즘                             | 노력 | 효과 |
| ------------ | ------------------------------- | ------- | --------- | ----------------------------------------- | ---- | ---- |
| feedback-01  | 액션 근처·필요한 동안 유지      | 불가    | 없음      | 19·25                                     | S    | 하   |
| feedback-02  | pressed는 모든 variant에서      | 런타임  | 부분      | variant별 기대표(primary는 root 배경)     | S    | 중   |
| feedback-03  | 완료 후에만 성공 안내           | 런타임  | 부분      | E2E 보류 요청, toast.promise 권장         | M    | 중   |
| feedback-04  | hover 토큰                      | 린트    | 부분      | 불일치만 금지(DS 예외 9곳)                | M    | 하   |
| feedback-05  | pressed 토큰·강도               | 린트    | 부분      | alpha 단조 TOKT                           | S    | 하   |
| feedback-06  | 전환은 Fast+Standard            | 린트    | 없음      | GRP motion                                | M    | 중   |
| feedback-07  | 대기: 라벨+Spinner              | 타입    | 없음      | PEND                                      | M    | 상   |
| feedback-08  | 완료는 인라인/Toast             | 불가    | 없음      | E2E 존재 단언                             | S    | 하   |
| feedback-09  | 색은 colorVars                  | 린트    | 부분      | 팔레트 금지(S)+provenance(M)              | M    | 상   |
| feedback-10  | 눌림≠성공                       | 린트    | 없음      | Feedback 토큰 hover/active 금지           | S    | 하   |
| feedback-11  | pressed scale 금지              | 린트    | 없음      | :active scale warn                        | S    | 하   |
| feedback-12  | 교정 입력엔 FieldError          | 런타임  | 부분      | FIELD 헬퍼                                | S    | 상   |
| feedback-13  | 비차단 완료는 Toast             | 불가    | 없음      | 27                                        | S    | 하   |
| feedback-14  | Undo 액션은 실제 핸들러         | 타입    | 없음      | toast 3경로 onClick 요구(breaking)        | M    | 중   |
| feedback-15  | 지속 안내는 Banner              | 불가    | 없음      | 19                                        | S    | 하   |
| feedback-16  | Spinner+상태 메시지             | 런타임  | 부분      | role=status/aria-busy                     | S    | 중   |
| feedback-17  | 측정 가능하면 Progress          | 불가    | 부분      | 없음                                      | S    | 하   |
| feedback-18  | 위험 액션은 AlertDialog         | 런타임† | 부분      | 보류 요청 흐름(린트는 오탐)               | M    | 중   |
| feedback-19  | 핵심 조건을 toast에만 두지 않음 | 런타임  | 없음      | 토스트 닫고 상태 잔존 확인                | S    | 상   |
| feedback-20  | Undo는 복원 먼저                | 런타임  | 없음      | 복원 E2E+예제 수정                        | M    | 중   |
| feedback-21  | Undo가 close만 하면 안 됨       | 린트    | 없음      | toast-action-handler                      | M    | 중   |
| feedback-22  | Dismiss all은 작업 취소 안 함   | 타입    | 부분      | negative 타입+browser                     | S    | 하   |
| feedback-23  | 중복 메시지 방지                | 불가    | 없음      | 안정 id                                   | S    | 하   |
| feedback-24  | 로딩·성공·실패 한 수명주기      | 린트    | 없음      | loading에 timeout:0 검사                  | M    | 중   |
| feedback-25  | 알림 후 상태 유지               | 런타임  | 없음      | 19                                        | S    | 중   |
| feedback-26  | Escape 순서                     | 런타임  | 충족      | 반복 키·IME                               | S    | 하   |
| feedback-27  | 일상 완료에 모달 금지           | 런타임  | 없음      | 새 dialog 집합 차분                       | S    | 중   |
| feedback-28  | 확인은 취소·확인                | 린트    | 없음      | AlertDialog 구조                          | S    | 하   |
| feedback-29  | 저장 중→결과                    | 런타임  | 부분      | 일반화 헬퍼                               | M    | 상   |
| feedback-30  | 실패 후 입력 보존               | 런타임  | 부분      | failSubmit 헬퍼                           | M    | 상   |
| feedback-31  | 실패 후 재시도 경로             | 런타임  | 부분      | 재시도 컨트롤+요청 횟수                   | M    | 중   |
| feedback-32  | 진행률 날조 금지                | 불가†   | 부분      | DS 결함(null=100%) 별도 수정              | M    | 중   |
| feedback-33  | 진행 표시+중복 방지             | 런타임† | 부분      | 이중 클릭·Enter 요청 수                   | M    | 상   |
| feedback-34  | 오류는 표면색 유지              | 타입    | 부분      | Input paint 거부 계약                     | S    | 중   |
| feedback-35  | 전경색만으로 전달 금지          | 타입    | 부분      | 34+FIELD                                  | S    | 중   |
| feedback-36  | Banner 톤 쌍                    | 린트    | 부분      | feedback-tone+bannerToneStyles            | M    | 상   |
| feedback-37  | stroke는 필요할 때만            | 불가    | 없음      | 36                                        | S    | 하   |
| feedback-38  | 설명은 fgSecondary              | 타입    | 부분      | FieldDescription placement화, Banner 정정 | M    | 하   |
| feedback-39  | 제약≠오류                       | 런타임  | 부분      | 최초 렌더 aria-invalid 0                  | S    | 중   |
| feedback-40  | 필드 오류는 입력 근처           | 런타임  | 부분      | 12                                        | S    | 하   |
| feedback-41  | 요청 실패는 지속 영역           | 런타임† | 부분      | 토스트 후 role=alert 잔존                 | S    | 중   |
| feedback-42  | Banner 톤 일관                  | 타입    | 없음      | bannerToneStyles(옵트인 관례)             | M    | 중   |
| feedback-43  | Banner에 variant 없음           | 타입    | 부분      | 선언 형태 ts-expect-error                 | S    | 중   |
| feedback-44+ | Banner 구성 구조                | 린트    | 없음      | JSX 구조 린트                             | S    | 하   |

### radius (23)

| ID         | 규칙                              | 분류   | 현재 검증 | 제안 메커니즘                                      | 노력 | 효과 |
| ---------- | --------------------------------- | ------ | --------- | -------------------------------------------------- | ---- | ---- |
| radius-01  | 규모·중첩에 맞는 반경             | 불가   | 없음      | 07·09                                              | S    | 하   |
| radius-02  | 고유 모서리 xstyle 금지           | 타입   | 부분      | XSTY 거부목록(반경·overflow). style/className은 08 | M    | 상   |
| radius-03  | sm은 디테일                       | 불가   | 없음      | 07의 값→토큰 제안                                  | S    | 하   |
| radius-04  | md는 작은 액션                    | 불가   | 없음      | 07의 값→토큰 제안                                  | S    | 하   |
| radius-05  | lg는 컨트롤·팝업                  | 불가†  | 부분      | DS 회귀 핀만                                       | S    | 하   |
| radius-06  | 원·알약은 full                    | 린트   | 없음      | 07 후 전용 메시지                                  | S    | 하   |
| radius-07  | 반경은 radiusVars                 | 린트   | 없음      | GRP radius(raw 11선언 정리)                        | M    | 상   |
| radius-08  | 기존 모서리 override 금지         | 린트†  | 없음      | style·xstyle 반경 린트                             | M    | 중   |
| radius-09  | 중첩 반경·간격                    | 런타임 | 없음      | 동심 감사                                          | L    | 중   |
| radius-10  | 중첩 동일 반경 금지               | 런타임 | 없음      | 09 경고                                            | S    | 하   |
| radius-11  | 새 반경 남발 금지                 | 린트   | 없음      | 07+키 세트 핀                                      | S    | 하   |
| radius-12  | 링·팝업 클립 방지                 | 런타임 | 부분      | 링 박스 포함 검사                                  | L    | 상   |
| radius-13  | overflow:hidden 주의              | 린트   | 부분      | 반경+overflow 보고(14곳)                           | M    | 중   |
| radius-14  | 이미지·카드 윤곽 일치             | 런타임 | 없음      | 09 통합                                            | M    | 하   |
| radius-15  | inset 이미지 반경                 | 런타임 | 없음      | 09                                                 | S    | 하   |
| radius-16  | 클립 전 포커스·메뉴 확인          | 타입   | 없음      | 02 거부목록+CardMedia                              | M    | 중   |
| radius-17  | 카드·다이얼로그 xl                | 런타임 | 없음      | 16px 핀, 가이드 xl 행 추가                         | S    | 하   |
| radius-18  | 원·알약 full 유지                 | 런타임 | 없음      | 높이≥12px 한정                                     | S    | 하   |
| radius-19  | 가이드 표=radiusVars              | 린트   | 부분      | DOCT                                               | S    | 하   |
| radius-20  | 존재하는 키만                     | 타입   | 충족      | 없음                                               | S    | 하   |
| radius-21+ | 같은 역할 같은 모서리             | 런타임 | 없음      | 08 스냅샷                                          | M    | 하   |
| radius-22+ | 컴포넌트가 모서리 정의            | 런타임 | 없음      | 08                                                 | S    | 하   |
| radius-23+ | `borderRadius: radiusVars.*` 형태 | 린트   | 없음      | 07                                                 | S    | 하   |

### voice-and-tone (26)

| ID                 | 규칙                   | 분류   | 현재 검증 | 제안 메커니즘                         | 노력 | 효과 |
| ------------------ | ---------------------- | ------ | --------- | ------------------------------------- | ---- | ---- |
| voice-and-tone-01  | 일관된 목소리          | 불가   | 없음      | 메시지 카탈로그·용어집                | S    | 중   |
| voice-and-tone-02  | 위험도별 설명량        | 불가   | 없음      | 13·14·19 대리                         | S    | 중   |
| voice-and-tone-03  | 확인된 사실로 시작     | 불가   | 없음      | 일반 오프너 warn                      | S    | 중   |
| voice-and-tone-04  | 내부 오류명 노출 금지  | 린트   | 없음      | COPY: err.message·코드 리터럴         | L    | 상   |
| voice-and-tone-05  | 책임 전가 금지         | 린트   | 없음      | COPY 거부목록                         | S    | 중   |
| voice-and-tone-06  | 결과 과장 금지         | 불가   | 없음      | 23+await 순서 린트                    | M    | 중   |
| voice-and-tone-07  | 격식 일관              | 린트   | 없음      | 옵션 설정형                           | M    | 중   |
| voice-and-tone-08  | 짧은 버튼 라벨         | 린트   | 없음      | 단어 수·종결 부호                     | S    | 중   |
| voice-and-tone-09  | 설명은 문장            | 린트   | 없음      | 종결 부호(Description 한정)           | S    | 중   |
| voice-and-tone-11  | 조건·다음 단계         | 불가   | 없음      | 체크리스트                            | S    | 하   |
| voice-and-tone-12  | 완료는 결과 명시       | 린트   | 없음      | success 제목 검사                     | S    | 중   |
| voice-and-tone-13  | 실패: 무엇+다음 행동   | 린트†  | 없음      | error toast에 description/action 요구 | M    | 상   |
| voice-and-tone-14  | 비가역 메시지          | 린트   | 부분      | AlertDialog 구조·복구 키워드          | M    | 상   |
| voice-and-tone-15  | 알면 원인 포함         | 불가   | 없음      | 오류 유니온 패턴                      | S    | 중   |
| voice-and-tone-16  | 미확인 원인 단정 금지  | 린트   | 없음      | 원인 어구 warn                        | S    | 중   |
| voice-and-tone-17  | 중요 결과 완화 금지    | 불가   | 없음      | 14·20                                 | S    | 중   |
| voice-and-tone-18  | 긴 사과 금지           | 린트   | 없음      | 길이·위치                             | S    | 하   |
| voice-and-tone-19  | 성공은 간결            | 린트   | 없음      | 8단어 warn                            | S    | 하   |
| voice-and-tone-20  | 친근함이 축소 안 함    | 린트   | 없음      | oops류                                | S    | 하   |
| voice-and-tone-21  | 검증은 교정 제시       | 린트   | 없음      | invalid·잘못 거부                     | S    | 중   |
| voice-and-tone-22  | 확인엔 결정·대상       | 린트   | 없음      | "Are you sure"·Yes/OK                 | S    | 중   |
| voice-and-tone-23  | 과장·느낌표 금지       | 린트   | 없음      | `!`·perfect                           | S    | 중   |
| voice-and-tone-24  | 예시 카피 조정         | 불가   | 없음      | 흐름 테스트                           | S    | 중   |
| voice-and-tone-25  | 없는 재시도 약속 금지  | 런타임 | 없음      | 빈 핸들러 린트+흐름 레시피            | M    | 중   |
| voice-and-tone-26+ | Writing 위임 규칙      | 린트   | 없음      | COPY role map 확장                    | S    | 하   |
| voice-and-tone-27+ | EN/KR 강도 불일치 해소 | 불가   | 없음      | 문서 정합                             | S    | 하   |

### design-token (26)

| ID               | 규칙                    | 분류   | 현재 검증 | 제안 메커니즘                                        | 노력 | 효과 |
| ---------------- | ----------------------- | ------ | --------- | ---------------------------------------------------- | ---- | ---- |
| design-token-01  | 같은 역할 같은 토큰     | 불가   | 부분      | 02·12                                                | S    | 하   |
| design-token-02  | 색은 colorVars          | 린트   | 부분      | var 폴백·shorthand·템플릿, strict 프리셋, CSS 스캐너 | M    | 상   |
| design-token-03  | 글꼴은 typo             | 린트   | 부분      | deprecated 멤버 보고, font shorthand                 | S    | 중   |
| design-token-04  | 간격은 spacingVars      | 린트   | 충족      | 표 용어 정렬                                         | S    | 하   |
| design-token-05  | 크기·폭 토큰            | 린트   | 없음      | GRP size(리터럴 약 77곳)                             | L    | 중   |
| design-token-06  | 반경 토큰               | 린트   | 없음      | GRP radius                                           | S    | 중   |
| design-token-07  | shadow 토큰             | 린트   | 부분      | GRP shadow(링형은 stroke 안내)                       | S    | 중   |
| design-token-08  | z-index 토큰            | 린트   | 없음      | GRP layer                                            | S    | 중   |
| design-token-09  | 시간·easing 토큰        | 린트   | 없음      | GRP motion                                           | S    | 중   |
| design-token-10  | disabled opacity 토큰   | 린트   | 없음      | disabled 컨텍스트만                                  | S    | 하   |
| design-token-11  | 속성별 토큰 그룹        | 린트   | 없음      | token-group-property                                 | M    | 상   |
| design-token-12  | colorVars 패밀리        | 린트   | 없음      | 11의 접두 표                                         | S    | 중   |
| design-token-13  | size/variant 우선       | 타입   | 부분      | 컨트롤 negative 계약                                 | M    | 상   |
| design-token-14  | 소유 결정 재설정 금지   | 타입   | 부분      | style 좁힘(breaking)                                 | L    | 중   |
| design-token-15  | 팔레트 사용 금지        | 린트   | 없음      | no-restricted-imports                                | S    | 중   |
| design-token-16  | 미매칭 값 로컬+사유     | 린트   | 부분      | disable-reason 룰                                    | M    | 중   |
| design-token-17  | 반복 시에만 공유 토큰   | 불가   | 없음      | PR 참조 수                                           | S    | 하   |
| design-token-18  | @bolerish/tokens import | 린트   | 없음      | 예시 수정+import 제한                                | S    | 중   |
| design-token-19  | StyleX 컴파일러 필요    | 런타임 | 부분      | uncompiled throw 단언                                | S    | 하   |
| design-token-20  | 없는 토큰 금지          | 타입   | 부분      | var 폴백 구멍·키 계약                                | S    | 상   |
| design-token-21  | 토큰 이름 확인          | 불가   | 없음      | 20                                                   | S    | 하   |
| design-token-22  | 표는 모든 그룹 명시     | 린트   | 없음      | DOCT                                                 | S    | 중   |
| design-token-24+ | 예시 코드 유효성        | 린트   | 없음      | 코드펜스 검사                                        | S    | 중   |
| design-token-25+ | 미리보기 링크 해소      | 린트   | 없음      | 링크 테스트                                          | S    | 하   |
| design-token-26+ | KR이 EN을 미러          | 린트   | 없음      | 표 대조                                              | S    | 하   |
| design-token-27+ | 카테고리별 린트 그룹    | 린트   | 없음      | 커버리지 매트릭스 테스트                             | S    | 하   |

### spacing (49)

| ID          | 규칙                        | 분류   | 현재 검증 | 제안 메커니즘                           | 노력 | 효과 |
| ----------- | --------------------------- | ------ | --------- | --------------------------------------- | ---- | ---- |
| spacing-01  | 관계별 다른 간격            | 불가†  | 없음      | 단조 가정은 DS도 위반. 토큰 순서 TOKT만 | S    | 하   |
| spacing-02  | 아이콘-라벨 간격            | 불가   | 없음      | iconGap 역할                            | M    | 하   |
| spacing-03  | 행·필드 간격                | 불가   | 없음      | ROLE affinity                           | S    | 하   |
| spacing-04  | 관련 필드 간격              | 불가   | 없음      | 11+affinity                             | S    | 하   |
| spacing-05  | 카드·패널 padding           | 런타임 | 부분      | Card 전 파트·밀도별 단언                | S    | 중   |
| spacing-06  | 섹션 간격                   | 불가   | 없음      | affinity                                | S    | 하   |
| spacing-07  | 모든 간격은 spacingVars     | 린트   | 부분      | 1-hop provenance, 폴백, gridGap 추가    | M    | 상   |
| spacing-08  | space0_5는 경계 조정만      | 린트   | 없음      | 템플릿 곱·gap에만 보고                  | M    | 하   |
| spacing-09  | 페이지 padding 반응형       | 런타임 | 없음      | 조건부 defineVars+TOKT                  | M    | 중   |
| spacing-10  | 라벨-입력 space2            | 런타임 | 부분      | field 스펙 8px/7px                      | S    | 중   |
| spacing-11  | 관련 필드 fieldGap          | 런타임 | 없음      | 10과 같은 스펙                          | S    | 중   |
| spacing-12  | 카드 간 space4              | 불가   | 없음      | cardGap 역할                            | S    | 하   |
| spacing-13  | 제목-설명 간격(가이드 모순) | 불가   | 없음      | 문서 결정 선행                          | S    | 중   |
| spacing-14  | 같은 관계 같은 토큰         | 불가   | 없음      | 30                                      | M    | 하   |
| spacing-15  | margin으로 정렬 숨기지 않음 | 불가   | 없음      | baseline 단언                           | M    | 하   |
| spacing-16  | md/sm 컨트롤 선택           | 불가   | 없음      | GRP size                                | M    | 중   |
| spacing-17  | 그룹 내 높이·padding 동일   | 런타임 | 없음      | 동일 컴포넌트 형제 감사                 | M    | 중   |
| spacing-18  | compact가 신호 약화 안 함   | 런타임 | 부분      | density별 axe·focus                     | M    | 상   |
| spacing-19  | 아이콘 전용은 size=icon     | 린트   | 없음      | ICON                                    | M    | 중   |
| spacing-20  | 글리프 대 히트 영역         | 불가   | 없음      | 21                                      | S    | 하   |
| spacing-21  | touch-first는 44px          | 런타임 | 부분      | API 결정 후 픽스처 한정                 | L    | 중   |
| spacing-22  | compact prop 금지           | 타입   | 없음      | d.ts 부재 테스트                        | S    | 하   |
| spacing-23  | density 값                  | 린트   | 부분      | custom property 값 정책                 | S    | 중   |
| spacing-24  | density 동일 적용           | 린트   | 없음      | TOKT 수식 테스트                        | S    | 중   |
| spacing-25  | controlXs 등 밀도 불변      | 린트   | 없음      | TOKT                                    | S    | 중   |
| spacing-26  | 섹션 간격은 부모 소유       | 린트   | 없음      | sectionGap은 gap류에만                  | M    | 중   |
| spacing-27  | 새 레이아웃은 역할 토큰     | 린트   | 없음      | opt-in prefer-roles                     | S    | 하   |
| spacing-28  | safe-area 미포함            | 린트   | 없음      | TOKT env( 부재                          | S    | 하   |
| spacing-29  | 역할 기본값 표              | 린트   | 없음      | DOCT                                    | S    | 중   |
| spacing-30  | 역할을 목적에만             | 린트   | 없음      | ROLE affinity                           | M    | 중   |
| spacing-31  | page+panel 중복 금지        | 불가   | 없음      | 체크리스트                              | M    | 하   |
| spacing-32  | 반응형 예외는 소유 레이아웃 | 불가   | 부분      | xstyle 점진 축소                        | L    | 하   |
| spacing-33  | theme.unit                  | 린트†  | 부분      | --bolerish-unit 값 검사                 | S    | 중   |
| spacing-34  | rem 대 px 모드              | 런타임 | 없음      | 루트 200% 단언                          | S    | 중   |
| spacing-35  | density 범위                | 린트†  | 부분      | 값 범위 린트                            | M    | 중   |
| spacing-36  | 퍼센트 레이아웃은 앱        | 불가   | 없음      | 문서                                    | S    | 하   |
| spacing-37  | init은 토큰 보존            | 불가   | 없음      | init 없음, fallback 테스트              | S    | 하   |
| spacing-38  | em margin·gap 허용          | 린트   | 부분      | em 크기 상한                            | S    | 하   |
| spacing-39  | padding엔 em 금지           | 린트   | 부분      | 38                                      | S    | 하   |
| spacing-40  | 겹침은 stroke 파생          | 린트   | 부분      | `calc(${token} * -1)`만                 | S    | 하   |
| spacing-41  | 허용 패턴은 억제 불필요     | 린트   | 충족      | disable 부재 CI                         | S    | 하   |
| spacing-42  | 카드 24px inset             | 런타임 | 부분      | 05                                      | S    | 중   |
| spacing-43  | 메뉴 행 36px                | 런타임 | 없음      | min-height 단언                         | S    | 중   |
| spacing-44+ | 역할은 spacingVars alias    | 린트   | 없음      | 29                                      | S    | 하   |
| spacing-45+ | px 모드 줌                  | 런타임 | 없음      | 줌 에뮬                                 | S    | 하   |
| spacing-46+ | 표 간 기본값 불일치 해소    | 불가   | 없음      | 29 선행                                 | S    | 중   |
| spacing-47+ | 경계 대신 간격              | 불가   | 없음      | 체크리스트                              | S    | 하   |
| spacing-48+ | density는 html에            | 린트   | 없음      | 23                                      | S    | 하   |
| spacing-49+ | gap/padding 속성 친화성     | 린트   | 없음      | ROLE                                    | S    | 하   |

### typography (38)

| ID             | 규칙                       | 분류    | 현재 검증 | 제안 메커니즘                 | 노력 | 효과 |
| -------------- | -------------------------- | ------- | --------- | ----------------------------- | ---- | ---- |
| typography-01  | 우선순위 먼저              | 불가    | 없음      | 체크리스트                    | S    | 하   |
| typography-02  | 페이지 제목 Heading page   | 타입    | 부분      | style Omit+계산 스타일 표     | S    | 중   |
| typography-03  | 섹션 제목                  | 타입    | 부분      | 02                            | S    | 중   |
| typography-04  | 본문 Paragraph body        | 타입    | 부분      | negative 계약+표              | S    | 중   |
| typography-05  | 보조 description           | 타입    | 부분      | 04                            | S    | 중   |
| typography-06  | 메타 caption               | 타입    | 부분      | 04                            | S    | 하   |
| typography-07  | Tight 대 Normal            | 불가†   | 부분      | 문구 정정(단일행 예외)        | S    | 하   |
| typography-08  | 컴포넌트 타이포 보존       | 타입    | 부분      | Field 텍스트 파트 placement화 | S    | 중   |
| typography-09  | 제목-버튼 baseline         | 런타임  | 없음      | 제로 사이즈 프로브            | M    | 중   |
| typography-10  | 체크박스 첫 줄             | 런타임  | 없음      | 09                            | M    | 중   |
| typography-11  | 축소해 맞추기 금지         | 런타임  | 부분      | LAYOUT(40% 확장 문자열)       | L    | 상   |
| typography-12  | 줄바꿈 허용·고정 높이 금지 | 런타임† | 없음      | LAYOUT 잘림 감지              | M    | 중   |
| typography-13  | 200% 줌·긴 문자열          | 런타임  | 부분      | zoom/longText 픽스처          | M    | 상   |
| typography-14  | letter-spacing 기본        | 린트    | 없음      | 음수만 보고                   | S    | 하   |
| typography-15  | lineHeight 값              | 린트    | 없음      | TOKT 핀                       | S    | 하   |
| typography-16  | 간격 먼저 조정             | 불가    | 없음      | 체크리스트                    | S    | 하   |
| typography-17  | 텍스트 간격 오버라이드     | 런타임  | 없음      | addStyleTag+LAYOUT            | M    | 상   |
| typography-18  | 문단은 Paragraph           | 린트    | 부분      | 문서 정정+use-components      | M    | 중   |
| typography-19  | Field 설명·오류 부품       | 린트    | 부분      | FIELD                         | M    | 중   |
| typography-20  | raw h1-h6 금지             | 린트    | 부분      | use-components+heading-order  | M    | 중   |
| typography-21  | typo 사용                  | 린트    | 없음      | const @deprecated+import 제한 | S    | 하   |
| typography-22  | 별도 테마 금지             | 린트    | 없음      | 동일성 테스트                 | S    | 하   |
| typography-23  | theme.unit                 | 린트†   | 부분      | 값 정책                       | S    | 중   |
| typography-24  | density 형식               | 린트†   | 부분      | 값 범위                       | M    | 중   |
| typography-25  | px 모드는 루트 폰트 무시   | 런타임  | 없음      | 200% 단언                     | S    | 중   |
| typography-26  | 토큰 사용                  | 린트    | 부분      | 패밀리 접두, font shorthand   | M    | 중   |
| typography-27  | 인라인 코드 em             | 린트    | 충족      | 상한 옵션                     | S    | 하   |
| typography-28  | 무단위 line-height         | 린트    | 충족      | 상한 옵션                     | S    | 하   |
| typography-29  | 상대 관계 허용             | 린트    | 부분      | CSS·StyleX 일치               | M    | 중   |
| typography-30  | 32/40, 20/25               | 런타임  | 부분      | 계산 스타일 표                | M    | 상   |
| typography-31  | 과업 제목 20/30            | 런타임  | 없음      | taskTitle 공유+표             | M    | 중   |
| typography-32  | 16/24·14/21·12/18          | 런타임  | 없음      | 표 행                         | S    | 중   |
| typography-33  | 문서 16/28·제목 36         | 런타임  | 부분      | h1 두 폭                      | S    | 하   |
| typography-34  | 소비자 설정 보존           | 린트†   | 부분      | 변수 할당 금지                | S    | 하   |
| typography-35+ | 역할 3요소 함께            | 린트    | 없음      | 누락 warn                     | M    | 하   |
| typography-36+ | 인라인 span 허용           | 린트    | 없음      | 18·19 경계                    | S    | 하   |
| typography-37+ | P 변형 색 역할             | 런타임  | 없음      | computed color 행             | S    | 하   |
| typography-38+ | subsection 문서 동기화     | 린트    | 없음      | docs-API 테스트               | S    | 하   |

### elevation (28)

| ID            | 규칙                        | 분류   | 현재 검증 | 제안 메커니즘                | 노력 | 효과 |
| ------------- | --------------------------- | ------ | --------- | ---------------------------- | ---- | ---- |
| elevation-01  | shadow=depth, z-index=layer | 린트   | 없음      | GRP elevation(링형 제외)     | M    | 상   |
| elevation-02  | 플로팅 메뉴 분리            | 런타임 | 부분      | box-shadow≠none, border>0    | S    | 중   |
| elevation-03  | 간격·경계 우선              | 불가   | 없음      | 체크리스트                   | S    | 하   |
| elevation-04  | 그룹엔 subtle               | 불가†  | 부분      | Tabs 회귀 유지               | S    | 하   |
| elevation-05  | floating 역할               | 런타임 | 부분      | 역할 표 sentinel             | M    | 중   |
| elevation-06  | 모달 overlay                | 런타임 | 부분      | 05 확장                      | S    | 중   |
| elevation-07  | backdrop<modal              | 런타임 | 부분      | elementsFromPoint 스택       | M    | 상   |
| elevation-08  | popup/notification 레이어   | 런타임 | 부분      | 합성 시나리오 hit-test       | M    | 상   |
| elevation-09  | 레이어 순서                 | 린트   | 없음      | TOKT                         | S    | 중   |
| elevation-10  | contact+ambient 2층         | 린트   | 부분      | TOKT 파싱                    | S    | 하   |
| elevation-11  | call site 추가 금지         | 린트†  | 없음      | 01·16이 xstyle까지 커버      | S    | 중   |
| elevation-12  | 모든 표면 shadow 금지       | 불가   | 없음      | 체크리스트                   | S    | 하   |
| elevation-13  | 다크는 색·경계로 분리       | 린트   | 부분      | 대비 하한 TOKT               | S    | 중   |
| elevation-14  | shadow엔 불투명+경계        | 런타임 | 부분      | floating·overlay 한정 불변식 | S    | 중   |
| elevation-15  | 관리되는 portal             | 린트   | 없음      | createPortal 제한            | S    | 하   |
| elevation-16  | z-index 9999 금지           | 린트   | 없음      | 01(소정수 상한)              | M    | 상   |
| elevation-17  | 덮이면 맥락 점검            | 불가   | 없음      | 진단 메시지                  | S    | 하   |
| elevation-18  | 팝업이 안 덮임              | 런타임 | 없음      | elementsFromPoint            | S    | 중   |
| elevation-19  | 행 명령은 Dropdown          | 불가   | 없음      | 체크리스트                   | S    | 하   |
| elevation-20  | 삭제는 AlertDialog          | 불가   | 없음      | 체크리스트                   | S    | 하   |
| elevation-21  | 모달 포커스·배경 차단       | 런타임 | 부분      | 모달 계약 스펙               | M    | 중   |
| elevation-22  | 두 테마 shadow 값           | 타입   | 부분      | `satisfies`                  | S    | 중   |
| elevation-23  | 쌓인 toast 선명             | 런타임 | 부분      | 3 toast 계산 스타일          | S    | 중   |
| elevation-24  | 레이어 문서화               | 린트   | 없음      | DOCT                         | S    | 하   |
| elevation-25+ | 비모달 계약                 | 런타임 | 없음      | modal 정책 정의 후           | S    | 하   |
| elevation-26+ | Tooltip·Toast 역할 문서화   | 린트   | 없음      | 가이드 표 보강               | S    | 하   |
| elevation-27+ | 레이어 상호작용 문서화      | 불가   | 없음      | 체크리스트                   | S    | 하   |
| elevation-28+ | 같은 광원 방향              | 린트   | 부분      | 10                           | S    | 하   |

### overview (49)

| ID           | 규칙                              | 분류    | 현재 검증 | 제안 메커니즘                        | 노력 | 효과 |
| ------------ | --------------------------------- | ------- | --------- | ------------------------------------ | ---- | ---- |
| overview-01  | 과업 중심 구성                    | 불가    | 없음      | 하위 규칙에 위임                     | S    | 하   |
| overview-02  | 5단계 순서                        | 불가    | 없음      | 요약에 과업 문장 요구                | S    | 하   |
| overview-03  | 역할 컴포넌트 사용                | 린트    | 없음      | 05에 통합                            | S    | 하   |
| overview-04  | 과업당 primary 1개                | 린트    | 없음      | single-primary-action(컨테이너 단위) | M    | 상   |
| overview-05  | DS 컴포넌트 우선                  | 린트    | 없음      | prefer-components(JSX 룰)            | S    | 중   |
| overview-06  | 지원 props만                      | 타입    | 부분      | negative 계약, 선언 스냅샷           | M    | 중   |
| overview-07  | 토큰 사용                         | 린트    | 부분      | strict 프리셋, CSS 스캐너            | M    | 상   |
| overview-08  | size·motion 토큰                  | 린트    | 없음      | GRP motion(S)+size warn              | M    | 중   |
| overview-09  | 속성-패밀리 일치                  | 린트    | 없음      | ROLE(위반 0 서브셋 error)            | M    | 중   |
| overview-10  | 4상태 확인                        | 런타임  | 없음      | page.route 매트릭스+axe              | M    | 중   |
| overview-11  | 긴 콘텐츠·줌                      | 런타임  | 부분      | LAYOUT                               | M    | 상   |
| overview-12  | 키보드 도달·포커스                | 런타임  | 부분      | tabSweep                             | L    | 상   |
| overview-13  | Switch 대 Checkbox                | 불가    | 없음      | 구조 힌트                            | S    | 하   |
| overview-14  | Field 연결                        | 린트    | 부분      | FIELD+axe label                      | M    | 상   |
| overview-15  | 실패 시 선택 보존                 | 런타임  | 없음      | 보존 헬퍼                            | M    | 중   |
| overview-16  | Foundation 읽기                   | 불가    | 없음      | 진단에 docs.url                      | S    | 하   |
| overview-17  | 토큰 provenance                   | 린트    | 부분      | import 바인딩, var 허용목록          | M    | 상   |
| overview-18  | 반경·shadow·z 토큰                | 린트    | 없음      | GRP                                  | M    | 중   |
| overview-19  | 상태·모션·피드백                  | 런타임  | 부분      | STATE+MOTION                         | L    | 중   |
| overview-20  | 접근성 일반                       | 런타임  | 부분      | auditAccessibility 헬퍼              | S    | 상   |
| overview-21  | 문구                              | 불가    | 없음      | COPY 일부                            | S    | 하   |
| overview-22  | 밀도에서도 과업 가능              | 런타임  | 부분      | compact+줌 흐름                      | M    | 중   |
| overview-23  | reflow, 클립 금지                 | 런타임  | 없음      | LAYOUT                               | M    | 중   |
| overview-24  | 텍스트 축소 금지                  | 런타임† | 없음      | 폭별 font-size 하락 감지             | M    | 하   |
| overview-25  | 주요 액션 노출                    | 런타임  | 없음      | 가시+hit-test                        | S    | 상   |
| overview-26  | 근접 우선                         | 불가    | 없음      | Card 중첩 휴리스틱                   | S    | 하   |
| overview-27  | 강조는 과업 따름                  | 불가    | 없음      | 04                                   | S    | 하   |
| overview-28  | 색만으로 오류 금지                | 런타임  | 부분      | accessible description 단언          | S    | 상   |
| overview-29  | 문제명+해결 경로                  | 불가    | 없음      | 필수 필드 구조                       | S    | 하   |
| overview-30  | 타이포 xstyle 금지                | 타입    | 부분      | 텍스트 파트 placement화              | M    | 중   |
| overview-31  | 예외 사유·범위                    | 린트    | 부분      | exception-reason 룰                  | S    | 중   |
| overview-32  | State 계약부터                    | 불가    | 없음      | State 규칙에 위임                    | S    | 하   |
| overview-33  | 전 styled 컴포넌트 3 props        | 타입    | 부분      | roles manifest 전수 검사             | M    | 중   |
| overview-34  | xstyle 제한 유지                  | 타입    | 부분      | manifest IsAssignable                | M    | 중   |
| overview-35  | 컴파일러 없이 작동                | 런타임  | 부분      | 모듈 CSS 픽스처                      | S    | 하   |
| overview-36  | 3채널 같은 요소                   | 런타임  | 부분      | 전체 export 표                       | M    | 중   |
| overview-37  | xstyle 결정적 override            | 런타임  | 없음      | 컴파일된 소비자 테스트               | M    | 중   |
| overview-38  | 소비자 class 보존                 | 런타임  | 부분      | 36                                   | S    | 하   |
| overview-39  | 소비자 inline 우선                | 런타임  | 부분      | 컴포넌트별                           | S    | 하   |
| overview-40  | 클래스 순서 추정 금지             | 런타임  | 없음      | expectOverrideWins                   | S    | 하   |
| overview-41  | 컨테이너 대 컨트롤 xstyle         | 타입    | 부분      | manifest 생성 계약                   | M    | 중   |
| overview-42  | override 후 재확인                | 런타임  | 없음      | verifyStates 헬퍼                    | L    | 중   |
| overview-43  | context-only엔 styling props 없음 | 타입    | 없음      | 부재 계약                            | S    | 하   |
| overview-44  | 문서화된 스타일 대상              | 런타임  | 부분      | stylingTarget 메타+DOM 표            | M    | 중   |
| overview-45  | 제목 역할 분리                    | 타입    | 없음      | Heading size="task"                  | M    | 중   |
| overview-46  | 32/20/16/14/12px                  | 런타임  | 부분      | typography 표                        | S    | 중   |
| overview-47+ | StyleX 컴파일 시 xstyle 사용      | 불가    | 없음      | 컴파일러 감지                        | S    | 하   |
| overview-48+ | className/style은 escape hatch    | 불가    | 없음      | 린트가 금지 안 하도록                | S    | 하   |
| overview-49+ | 권고는 출발점→warn                | 불가    | 없음      | 룰 심각도 정책                       | S    | 하   |

### accessibility (52)

| ID                | 규칙                            | 분류   | 현재 검증 | 제안 메커니즘                            | 노력 | 효과 |
| ----------------- | ------------------------------- | ------ | --------- | ---------------------------------------- | ---- | ---- |
| accessibility-01  | 포인터 과업은 키보드로도        | 런타임 | 부분      | React props 기반 핸들러 감지+포커스 불가 | M    | 상   |
| accessibility-02  | 액션 대 이동                    | 린트   | 부분      | import-resolving 룰+LinkProps union      | M    | 상   |
| accessibility-03  | 제목 계층                       | 런타임 | 부분      | axe heading-order 별도 패스              | S    | 중   |
| accessibility-04  | 반복 탐색 건너뛰기              | 런타임 | 부분      | docs skip-link 스펙                      | S    | 하   |
| accessibility-05  | html lang                       | 린트   | 충족      | 없음                                     | S    | 하   |
| accessibility-06  | 라벨 연결                       | 런타임 | 부분      | axe label+getByLabel 표                  | S    | 중   |
| accessibility-07  | 아이콘 버튼 이름                | 린트†  | 부분      | ICON                                     | M    | 상   |
| accessibility-08  | 장식 aria-hidden                | 린트   | 없음      | ICON(조상 인식)                          | M    | 중   |
| accessibility-09  | 이미지 alt                      | 타입†  | 부분      | AvatarImage alt 필수                     | S    | 중   |
| accessibility-10  | 장식 이미지 빈 alt              | 불가   | 부분      | alt-text+axe                             | S    | 하   |
| accessibility-11  | 필수 지시는 Tooltip에 두지 않음 | 불가   | 없음      | 길이 휴리스틱                            | S    | 하   |
| accessibility-12  | Tab 순서                        | 런타임 | 부분      | tabOrder 헬퍼                            | M    | 중   |
| accessibility-13  | Enter/Space 활성화              | 린트   | 부분      | native-activation(비앵커 Link render)    | S    | 중   |
| accessibility-14  | 복합 컨트롤 화살표              | 런타임 | 부분      | 표 기반 계약                             | S    | 중   |
| accessibility-15  | Escape·닫기 버튼                | 런타임 | 부분      | POPUP 표                                 | M    | 상   |
| accessibility-16  | 닫힌 뒤 포커스 복귀             | 런타임 | 부분      | POPUP(entry별 returnTo)                  | M    | 상   |
| accessibility-17  | 모달 포커스 가둠                | 런타임 | 부분      | POPUP Tab 순환                           | S    | 중   |
| accessibility-18  | 모달은 닫는 방법                | 런타임 | 부분      | POPUP                                    | S    | 중   |
| accessibility-19  | sticky가 포커스 안 가림         | 런타임 | 부분      | Tab+elementsFromPoint                    | M    | 중   |
| accessibility-20  | 포커스 표시 유지                | 린트   | 부분      | focus-indicator+런타임 delta             | M    | 상   |
| accessibility-21  | 양수 tabIndex 금지              | 린트   | 충족      | 없음                                     | S    | 하   |
| accessibility-22  | 드래그 대안                     | 불가   | 부분      | 확인 강제 린트                           | S    | 하   |
| accessibility-23  | 텍스트 4.5                      | 런타임 | 부분      | 예외 허용목록, incomplete 단언           | S    | 상   |
| accessibility-24  | 큰 글자 조건                    | 린트†  | 충족      | typography TOKT                          | S    | 하   |
| accessibility-25  | 실제 조합 대비                  | 린트†  | 부분      | entry 내 쌍 추출→TOKT                    | M    | 중   |
| accessibility-26  | 오류·선택 색만 금지             | 런타임 | 부분      | 비색 delta 헬퍼                          | M    | 중   |
| accessibility-27  | 타깃 24px                       | 런타임 | 충족      | density 0.875 패스                       | S    | 중   |
| accessibility-28  | 아이콘 크기 대 히트 영역        | 린트   | 없음      | icon 토큰을 hover 객체 크기로 쓰면 warn  | M    | 하   |
| accessibility-29  | 44px touchTarget                | 불가†  | 부분      | 토큰 핀만                                | S    | 하   |
| accessibility-30  | 200% 줌 클립 금지               | 런타임 | 부분      | LAYOUT                                   | M    | 상   |
| accessibility-31  | 텍스트 간격                     | 런타임 | 부분      | addStyleTag+LAYOUT                       | M    | 상   |
| accessibility-32  | invalid·describedby             | 런타임 | 부분      | field 스펙+[aria-invalid] 스타일         | S    | 상   |
| accessibility-33  | 실패 후 입력 보존               | 런타임 | 부분      | 재사용 헬퍼                              | S    | 중   |
| accessibility-34  | 오류는 교정 방법                | 불가   | 없음      | FieldError 필수화는 기각                 | S    | 하   |
| accessibility-35  | 결과 낭독, 포커스 이동 없음     | 런타임 | 부분      | expectAnnouncement                       | M    | 상   |
| accessibility-36  | polite/assertive                | 불가   | 부분      | announce/role 배타 타입                  | S    | 중   |
| accessibility-37  | 중복 낭독 방지                  | 런타임 | 없음      | Banner·Snackbar만 1개(Toast 제외)        | S    | 중   |
| accessibility-38  | 인증 필드 붙여넣기 허용         | 린트   | 부분      | auth-field-input+OTP 테스트              | M    | 중   |
| accessibility-39  | 설정 변경 end-to-end            | 불가   | 부분      | 키보드 전용+expectAnnouncement           | S    | 중   |
| accessibility-40  | 자동 검사 먼저                  | 런타임 | 부분      | best-practice 일부, incomplete 허용목록  | M    | 상   |
| accessibility-41  | 키보드만으로 완료               | 런타임 | 부분      | `*.keyboard.browser.spec.ts`+click 금지  | M    | 중   |
| accessibility-42  | 스크린리더 확인                 | 불가   | 부분      | toMatchAriaSnapshot                      | M    | 중   |
| accessibility-43  | 라이트·다크                     | 런타임 | 충족      | 커스텀 테마는 52                         | S    | 하   |
| accessibility-44  | forced-colors                   | 런타임 | 부분      | POPUP에 forcedColors 추가                | S    | 중   |
| accessibility-45  | reduced motion                  | 런타임 | 부분      | MOTION                                   | M    | 중   |
| accessibility-46  | 자동 통과≠적합성                | 불가   | 부분      | PR 템플릿                                | S    | 하   |
| accessibility-47  | 인증 주장 금지                  | 린트   | 없음      | 문서 문구 스캔                           | S    | 하   |
| accessibility-48  | 합성 배경 3:1                   | 린트†  | 부분      | check_theme                              | M    | 상   |
| accessibility-49+ | 텍스트 간격 언어별 적용         | 불가   | 없음      | 31에서 선택                              | S    | 하   |
| accessibility-50+ | 라벨·오류·주요 액션 가시        | 런타임 | 없음      | 30·31 대상 지정                          | S    | 중   |
| accessibility-51+ | 24px와 44px은 별개              | 런타임 | 부분      | 27·29 분리                               | S    | 하   |
| accessibility-52+ | 비활성 예외는 비활성 한정       | 린트   | 없음      | ROLE disabled 컨텍스트                   | S    | 중   |

### writing (18)

| ID         | 규칙                       | 분류   | 현재 검증 | 제안 메커니즘                                     | 노력 | 효과 |
| ---------- | -------------------------- | ------ | --------- | ------------------------------------------------- | ---- | ---- |
| writing-01 | 한 이야기로 연결           | 불가   | 없음      | 하위 규칙                                         | S    | 하   |
| writing-02 | 액션 라벨은 구체적         | 린트   | 없음      | COPY action-label(이중언어, opt-in)               | M    | 중   |
| writing-03 | 같은 액션 같은 용어        | 린트   | 없음      | 용어집 옵션(기본 no-op)                           | M    | 하   |
| writing-04 | 보이는 라벨                | 린트   | 부분      | input-label(bare aria-label은 warn)+런타임 labels | M    | 상   |
| writing-05 | placeholder는 예시만       | 린트   | 없음      | 명령형·라벨 동일 warn                             | S    | 하   |
| writing-06 | 오류: 무엇+다음 행동       | 불가   | 없음      | Voice-13                                          | S    | 중   |
| writing-07 | 빈 상태 구성               | 린트   | 없음      | Empty에 Title+Description                         | M    | 하   |
| writing-08 | 삭제 확인 구성             | 린트†  | 없음      | delete-confirmation 구조 린트                     | M    | 중   |
| writing-09 | 완료는 실제 결과           | 불가   | 없음      | 거부 목록                                         | S    | 하   |
| writing-10 | 같은 객체 같은 이름        | 불가   | 없음      | 카피 모듈 as const                                | M    | 중   |
| writing-11 | 실패+재시도                | 불가   | 없음      | 실패 경로 테스트                                  | M    | 중   |
| writing-12 | 검증은 교정 제시           | 린트   | 없음      | error-copy                                        | S    | 중   |
| writing-13 | 미확인 원인 단정 금지      | 불가   | 없음      | 어구 warn                                         | M    | 중   |
| writing-14 | 구분 불가 원인은 아는 것만 | 불가   | 없음      | unknown 포함 유니온                               | M    | 하   |
| writing-15 | 이름만으로 액션 구분       | 런타임 | 부분      | 중복 role+name 감사                               | M    | 중   |
| writing-16 | 단축해도 필수 조건 유지    | 불가   | 없음      | 잘림 감지                                         | M    | 하   |
| writing-17 | 같은 대상명                | 불가   | 없음      | 단일 target 소스                                  | M    | 하   |
| writing-18 | 이름 ⊇ 보이는 텍스트       | 런타임 | 부분      | 예제 확장+label-in-name 린트                      | M    | 중   |

## 3. 우선순위 로드맵

공유 메커니즘 코드 정의:

| 코드                      | 내용                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| GRP                       | `foundations.json`·`Group` 확장으로 radius/shadow/layer/motion/size/opacity 정책 그룹 추가 |
| ROLE                      | member 표현식의 속성·상태 컨텍스트·패밀리·provenance 린트                                  |
| ICON                      | Phosphor import 추적 아이콘 린트                                                           |
| FIELD                     | field-composition 린트+무효 필드 DOM 헬퍼                                                  |
| COPY                      | role map 카피 린트(opt-in)                                                                 |
| XSTY                      | `StyleXStylesWithout` 거부목록 xstyle 타입                                                 |
| PEND                      | Button pending 유니온                                                                      |
| TOKT/DOCT                 | 토큰 단위 테스트 / 가이드-토큰 일관성 테스트                                               |
| STATE/POPUP/LAYOUT/MOTION | Playwright 공용 하네스(상태 매트릭스 / 팝업 계약 / 레이아웃·줌 / reduced-motion)           |
| GRAD                      | gradient 린트+스펙                                                                         |
| E2E/AXE                   | 보류·실패 요청 레시피 / axe 확장                                                           |

### 3.1 Top 10 (영향 대비 노력 순)

| 순위 | 항목(공유 메커니즘)         | 해소 규칙                                                                                                                                                  | 노력 | 효과 | 첫 단계                                                                                                                                    |
| ---- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | GRP 정책 그룹 확장          | radius-06·07·11·23, elevation-01·11·16, design-token-05~10, motion-02·03·06·13·17·29, feedback-06, layout-08·19·21·28, overview-08·18, spacing-16·23·33·35 | M    | 상   | `token-policy.ts` `Group`에 `radius`를 추가하고 `foundations.json` 항목을 넣은 뒤 raw 11선언을 정리                                        |
| 2    | POPUP 팝업 계약 스펙        | accessibility-15~~18·44, elevation-02·05~~08·14·18·21, motion-05·10·11, feedback-26·27                                                                     | S–M  | 상   | `floating-surface.browser.spec.ts`에 Escape·focus return·`elementsFromPoint`를 `openedExamples` 항목별로 추가                              |
| 3    | ICON 아이콘 린트 패밀리     | iconography-03·06·07·09~~12·17~~20, accessibility-07~09, spacing-19                                                                                        | M    | 상   | 조상 래퍼를 인식하는 aria-hidden 룰을 만들고 누락 8곳을 수정. ButtonProps는 shape square/circle에도 이름을 요구                            |
| 4    | DOCT/TOKT 문서·토큰 테스트  | color-17·28~~37·62·64, radius-11·19, spacing-24·25·28·29·44, design-token-22·24~~27, elevation-09·10·13·22·24, typography-15·21·22·38                      | S    | 중   | color 가이드 dark 보조 텍스트 행을 수정하고, 역할 키로 표를 파싱하는 테스트를 SyntheticModule 로더로 추가                                  |
| 5    | ROLE 토큰 역할·provenance   | color-02·11·12·21·22·24, state-01~~05·07·11·13·25~~29·33·63·68·74, feedback-04·05·09~11·36, design-token-11·12·15, overview-09·17, spacing-26·27·30        | M–L  | 상   | colorPalette `no-restricted-imports`(S)부터 시작. 이어서 위반 0인 서브셋(color←fg*)과 `:hover/:active` 순방향 표를 적용                    |
| 6    | PEND Button pending API     | state-09·16·19, feedback-07·33                                                                                                                             | M    | 상   | pending·pendingLabel 유니온에 focusableWhenDisabled를 적용하고 changeset 작성. json-render가 이를 위임                                     |
| 7    | MOTION reduced-motion sweep | motion-14·16·20·21·23·27, accessibility-45, gradient-20                                                                                                    | M    | 상   | `sidebar.tsx:521`·`global.css:102` 가드를 수정하고 reduce+system/on/속성 제거 3모드 sweep 추가(양성 대조군 포함)                           |
| 8    | FIELD 필드 조합·무효 배선   | layout-03, overview-14·28, accessibility-06·32, feedback-12·35·39·40, writing-04, state-10·20·21, color-13                                                 | S–M  | 상   | `[aria-invalid]`→accessible description 단언 헬퍼 먼저. 이어서 Input 스타일을 `[aria-invalid]` 속성 기반으로, field-composition은 warn으로 |
| 9    | LAYOUT 레이아웃·줌 인스펙터 | typography-11~13·17, accessibility-30·31·50, overview-11·23·25, layout-09·17·19·20·27, spacing-18                                                          | M    | 상   | docs `inspectLayout`에서 범용 overflow·클립 감지를 추출해 Default 예제에 320px/200%/텍스트 간격으로 적용                                   |
| 10   | STATE 상태 매트릭스         | state-02·03·06·08·15·22·23·30·51·52·54~~56·72·73·75·77, color-03·06·10·25·27·57~~60, feedback-02·34, overview-19                                           | L    | 상   | `?fixture=state-matrix`와 sentinel `expectRole` 헬퍼를 추가해 Button 5변형부터 시작                                                        |

차순위:

- COPY 카피 린트(voice-and-tone-04·05·07~~09·12~~14·16·18~23·26, writing-02·03·05·07·08·12): 별도 copy-policy 파일과 opt-in 프리셋으로 만들고, docs 예제('Done' 18곳, 'Saved.' 8곳)를 먼저 정리합니다.
- XSTY 거부목록 xstyle 타입(radius-02·16, typography-08, overview-30·33·34·41, motion-09, layout-16, design-token-13·14): breaking이라 major 또는 deprecation 경로가 필요합니다.

단일 메커니즘이 여는 규칙이 가장 많은 순서는 GRP, ROLE, STATE, DOCT/TOKT입니다.

## 4. 검증 불가 규칙

총 119개이며, 약한 근사 신호를 6개 그룹으로 묶었습니다.

| 그룹                      | 규칙 ID                                                                                                                                                                                         | 근사 신호                                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 컴포넌트·패턴 선택(11)    | layout-01·02·04·22·23·24, elevation-19·20, overview-13·27, state-65                                                                                                                             | 네이티브 대체물 금지 린트, json-render 닫힌 카탈로그, form+submit 안 Switch 같은 구조 힌트        |
| 카피·톤·문구 품질(24)     | voice-and-tone-01·02·03·06·11·15·17·24·27, writing-01·06·09·10·11·13·14·16·17, accessibility-34, overview-21·29, state-45·47·59                                                                 | COPY 거부목록, 용어집·단일 소스, 존재 단언, 실패 경로 E2E, 오류 유니온 exhaustive                 |
| 시각 취향·스케일 선택(38) | gradient-19, iconography-01·02·16, color-04·05·07·08·20·23·26·33, motion-01·04·18, radius-01·03·04·05, spacing-01·02·03·04·06·12~16·20·31, typography-01·07·16, elevation-03·04·12, overview-26 | 토큰 패밀리·역할 린트와 대비 테스트로 일부, 값→토큰 제안 메시지, 시각 회귀. 정답 판정은 불가      |
| 앱 로직·의도(16)          | color-13·14·19·45, motion-19, state-24·60·64, feedback-01·08·13·15·17·23·32·37                                                                                                                  | holdRequest/failSubmit E2E, toast.promise 유도, 타입화된 에러 유니온                              |
| 프로세스·책임 경계(23)    | overview-01·02·16·32·47·48·49, design-token-01·17·21, spacing-32·36·37·46·47, elevation-17·27, motion-24, accessibility-46·49, state-76·78, iconography-21                                      | 체크리스트, 진단 메시지에 docs.url, PR 템플릿. 문서 모순(state-76, spacing-46)은 문서를 먼저 고침 |
| 접근성 수동·보조기술(7)   | accessibility-10·11·22·29·36·39·42                                                                                                                                                              | alt-text 린트, aria snapshot 회귀, announce/role 배타 타입, 드래그 대안 확인 강제                 |

## 5. 검증 신뢰도

- 분류가 바뀐 규칙은 41건입니다(†).
  - 타입→린트(10): iconography-05·18, accessibility-07, spacing-33·35, typography-23·24, elevation-11, voice-and-tone-13, writing-08
  - 타입→런타임(2): color-57, feedback-33
  - 린트→런타임(4): color-59, feedback-18, typography-12, overview-24
  - 린트→타입(1): accessibility-09
  - 린트→불가(2): state-65, typography-07
  - 런타임→린트(11): layout-15, color-52, motion-15, state-48·50·70, radius-08, typography-34, accessibility-24·25·48
  - 런타임→불가(6): motion-19, feedback-32, radius-05, spacing-01, elevation-04, accessibility-29
  - 불가→린트(3): gradient-02, layout-05, color-28
  - 불가→런타임(1): feedback-41
  - 불가→타입(1): state-38
- 제거한 규칙은 gradient-22, voice-and-tone-10, design-token-23, writing-19입니다. 지침에 없거나 독립 검증이 없는 규칙입니다.
- 추가한 규칙은 48개이고 `+`로 표시했습니다.
- 노력·효과·현재 검증은 수십 건을 조정했습니다. 대표적으로 toast action 린트의 라벨 의존 제거, 팔레트 import 금지는 barrel 포함, focus-indicator 린트는 프로그램 포커스 표면 면제입니다.
- 불확실한 점:
  - Oxlint JS 플러그인의 옵션 전달, `page.clock` 기반 즉시-열림 검증, `StyleXStylesWithout` 거부목록의 일부 형태는 검증자 프로브나 이론에 의존합니다. 도입 시 먼저 확인하세요.
  - "구현만 있고 테스트가 없음"은 현재 검증 없음으로 집계했습니다.
  - 합계는 최종 분류 기준입니다.
