# 색상

색상의 역할을 일관되게 쓰면 사용자는 제목, 보조 설명, 필요한 행동을 빠르게 구별할 수 있습니다. 역할에 맞는 의미 토큰을 선택하면 라이트·다크 모드에서도 같은 기준으로 화면을 구성할 수 있습니다.

## 선택 기준

| 사용 상황                 | 권장 선택                 | 적용 코드                              |
| ------------------------- | ------------------------- | -------------------------------------- |
| 화면의 가장 바깥 배경     | `colorVars.bgCanvas`      | `backgroundColor: colorVars.bgCanvas`  |
| 일반 콘텐츠 영역          | `colorVars.bgSurface`     | `backgroundColor: colorVars.bgSurface` |
| 약하게 구별할 영역        | `colorVars.bgSubtle`      | `backgroundColor: colorVars.bgSubtle`  |
| 팝업처럼 떠 있는 표면     | `colorVars.bgRaised`      | `backgroundColor: colorVars.bgRaised`  |
| 제목·필수 본문            | `colorVars.fgPrimary`     | `color: colorVars.fgPrimary`           |
| 설명·보조 정보            | `colorVars.fgSecondary`   | `color: colorVars.fgSecondary`         |
| 일반 구분선               | `colorVars.strokeDefault` | `borderColor: colorVars.strokeDefault` |
| 반드시 구별해야 하는 경계 | `colorVars.strokeControl` | `borderColor: colorVars.strokeControl` |

주요 행동이나 파괴적 행동의 배경에는 대응하는 `fgOnActionPrimary` 또는 `fgOnActionDestructive`를 사용합니다. 오류는 `fgFeedbackError` 같은 상태 토큰과 구체적인 설명을 함께 사용합니다.

## 적용 예시

### 설정 패널에 적용하기

패널은 `bgSurface`, 제목은 `fgPrimary`, 보조 설명은 `fgSecondary`로 구성합니다. 저장 오류가 생기면 오류 색과 함께 수정 방법을 표시합니다. 설명과 오류를 모두 약한 색으로 처리하면 지금 해결할 문제가 묻힙니다.

> 라이트·다크 모드에서 같은 의미 토큰을 유지합니다. 의미 토큰을 썼다는 이유만으로 모든 전경·배경 조합의 대비가 보장되지는 않습니다. 실제 조합을 검사하고, 상태를 색만으로 전달하지 않습니다.

## 위계와 경계

`fgPrimary`는 필수 본문, `fgSecondary`는 읽을 수 있어야 하는 보조 설명에 사용합니다.
`fgTertiary`는 중요도가 낮은 부가 표시, `fgDisabled`는 실제로 사용할 수 없는 조작에만
사용합니다. 보조 설명을 비활성 색으로 처리하지 않습니다.

메뉴 구분선을 포함한 장식 구획에는 `strokeDefault`를 사용합니다. 행동 그룹은 간격과 레이블로 구분합니다. 필수 컨트롤 경계에는 `strokeControl`을 사용하며 선택·오류·포커스는 전용 토큰을 유지합니다. 경계선만으로 충분한 대비가 보장되지는 않습니다.

선택과 드롭의 배경·전경·경계 조합은 [상태](/docs/foundations/state)의
역할별 조합 계약을 따릅니다. `bgSubtle`만으로 선택을 표시하지 않습니다.

## 대비

- 주요 행동과 현재 단계는 흑백 대비로 구분합니다. 정보·성공·경고·오류 색은 각 상태를 알리는 데 씁니다.
- 글자는 4.5:1, 필수 컨트롤·포커스 경계는 3:1을 기준으로 합니다.
- 위험 행동은 빨강 채움 위의 빨강 글자입니다. 작은 글자의 4.5:1은 보장되지 않으므로, 제품에 필요하면 테마에서 글자색을 더 진하게 조정합니다.
- 패널은 불투명하게 유지합니다.

## 앱에서 정의하는 색

`stylex.defineVars`, `createTheme`, 커스텀 속성(`--*`)의 색은 OKLCH로 작성합니다. 이곳의 hex·`rgb()`·`hsl()`은
나중에 `var()`로 읽혀 토큰 검사를 우회합니다. `bolerish-ui/color-format`이 이를 진단합니다.

패키지 팔레트를 고칠 때는 [팔레트 작성 안내](https://github.com/bolerish/ui/blob/main/packages/tokens/palette/README.md)를 봅니다.
