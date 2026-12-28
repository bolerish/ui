# 글자

글자의 크기·굵기·행간을 역할에 맞게 조합하면 사용자는 제목을 훑고 필요한 본문을 편하게 읽을 수 있습니다. 정보의 중요도와 읽을 분량을 먼저 정한 뒤 글꼴과 크기를 선택합니다.

## 선택 기준

| 사용 상황              | 권장 선택                           | 적용 코드                                       |
| ---------------------- | ----------------------------------- | ----------------------------------------------- |
| 페이지 제목            | `fontSizeXl` + `fontWeightSemibold` | `<Heading level={1} size="page">…</Heading>`    |
| 섹션 제목              | `fontSizeLg` + `fontWeightSemibold` | `<Heading level={2} size="section">…</Heading>` |
| 긴 설명·읽기 중심 본문 | `fontSizeMd` + `lineHeightNormal`   | `<P>…</P>`                                      |
| 컨트롤 주변 설명       | `fontSizeSm` + `lineHeightNormal`   | `<P variant="description">…</P>`                |
| 보조 정보              | `fontSizeXs`                        | `<P variant="caption">…</P>`                    |

짧은 제목은 `lineHeightTight`, 여러 줄을 읽는 본문은 `lineHeightNormal`을 기본으로 합니다. 위 조합은 새 화면의 시작점이며 기존 `Button`, Toast, `Field`의 내부 글자 크기를 일괄 변경하는 규칙이 아닙니다.

### 정렬 기준

제목과 버튼 글자를 나란히 놓을 때는 제목의 첫 줄 기준선에 맞춥니다. 제목의 높이를 버튼 높이로 고정하지 않습니다. 체크박스와 설명이 함께 있으면 체크박스를 첫 줄에 맞추고, 줄이 늘어나도 가운데로 이동하지 않게 합니다.

> 필수 안내를 작게 줄여 공간에 맞추거나 글꼴 크기를 줄여 긴 번역을 숨기지 않습니다. 텍스트 영역의 높이를 고정하지 않고 줄바꿈에 따라 늘어나게 합니다. 200% 확대와 긴 한국어·영문 문장으로 확인합니다.

### 자간과 행간

- `typo`에는 자간 토큰이 없습니다. 촘촘하게 보이려고 본문 자간을 줄이지 않습니다.
- 짧은 제목은 `lineHeightTight`(1.25), 여러 줄 본문은 `lineHeightNormal`(1.5)을 씁니다.
- 밀도는 간격과 배치로 먼저 조정하고, 사용자가 글자 간격을 넓혀도 내용이 잘리지 않게 합니다.
- 문장 안 텍스트는 `span`에 토큰을 적용합니다. 인라인 코드는 양수 `em` 크기, 읽기 화면은 단위 없는 줄 높이를 쓸 수 있습니다.
- 사용자의 글꼴·단위·밀도 선택을 유지합니다. 확인 방법은 [Accessibility](/docs/foundations/accessibility)를 참고합니다.

## 적용 예시

### 제목 아래 설명이 두 줄이 될 때

짧은 제목에는 `lineHeightTight`, 여러 줄 설명에는 `lineHeightNormal`을 사용합니다. 옆에 버튼이 있으면 제목 첫 줄을 기준으로 정렬하고 설명은 아래로 늘어나게 합니다. 제목 높이를 버튼 높이에 맞추면 줄바꿈에 따라 관계가 흔들릴 수 있습니다.

### 태그에 스타일 적용하기

- 문단은 [P](/docs/components/p)를 씁니다. `body`, `description`, `caption` 변형이 크기·행간·색상을 정합니다.
- [Heading](/docs/components/heading)으로 HTML 단계와 시각적 크기를 따로 정합니다.
- 입력 설명과 오류는 전용 Field 컴포넌트를 씁니다.
