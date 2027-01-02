# dsh-output-styles

> 런타임에서 모델의 출력 스타일을 전환하세요—`/style concise` 한 번이면 이후 모든 답변이 간결해집니다.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-output-styles
```

> 커뮤니티 플러그인이며 DeepSeek 공식 프로젝트와 무관합니다. 공식 업스트림 저장소: `PerryLink/dsh-output-styles` (Gitee 미러 제공).

![dsh-output-styles 실제 스크린샷: DSH Web UI에서 /style을 입력해 연 스타일 선택기(끄기와 6가지 기본 스타일 표시)](docs/assets/dsh-output-styles-style-picker-2026-12-13.png)

*실제 캡처(2026-12-13, DSH `dsh-v0.3.0-rc.1`): 라이브 세션 입력창에서 `/style`을 입력하면 `popupSelect` 선택기가 열리며 `concise`가 선택됩니다.*

### 설치 직후 첫 실행 예시

> `/style`을 입력해 출력 스타일 선택기를 열거나 `/style concise`를 바로 실행해 현재 세션을 간결한 응답 모드로 전환하세요.

## 소개

`dsh-output-styles`는 DeepSeek Harness용 Claude Code `outputStyles` 동등 구현입니다. 출력 스타일을 일반 Markdown 파일로 정의하고 6가지 내장 프리셋을 제공하며, `/style` 명령과 Web 선택기로 세션별 상태를 영구 저장해 매 시스템 프롬프트 조립 시 자동 주입합니다. 또한 `output.render.*` 프레젠터 레지스트리와 `/transcript` 세션 내보내기 명령을 지원합니다.

## 빠른 시작

1. 대상 프로파일에 플러그인을 설치합니다:

```sh
dsh plugin --profile web add dsh-output-styles
```

2. 해당 DSH 프로파일을 재시작합니다.
3. 세션 입력창에 `/style`을 입력해 Web 선택기를 열거나 `/style concise`로 현재 세션 스타일을 즉시 전환합니다.

## 핵심 기능

- **6가지 내장 스타일 + Markdown 사용자 정의 확장**: `concise`, `explanatory`, `formal`, `learning`, `proactive`, `step-by-step`을 기본 제공하며, `stylesDir` 디렉터리의 사용자 정의 `.md` 파일 변경을 실시간 감시해 핫 리로드합니다.
- **세션별 영속화 및 시스템 프롬프트 주입**: 스타일 선택은 `output_style` 저장소 도메인에 기록되며 `systemPrompt.section()`(기본 순서 `90`)을 통해 요청마다 자동 주입되어 다른 세션에 영향을 주지 않습니다.
- **프레젠터 레지스트리 및 조건 규칙**: `output.render.*` 프레젠터 등록과 `rules` 조건 매칭을 지원하며, `defaultStyle`과 `rules`는 Web 설정에서 즉시 핫 수정할 수 있습니다.
- **호환성 및 세션 내보내기**: `compatJson: true`로 기존 JSON 스타일 구성을 호환 읽기하며, `/transcript`로 Markdown/HTML 기록을 내보냅니다(`--save` 디스크 저장 시 승인 게이트 적용).

## 작동 원리

![dsh-output-styles 워크플로: stylesDir에서 내장 및 사용자 정의 Markdown 스타일을 로드하고 /style로 output_style에 저장한 뒤 systemPrompt.section으로 순차 주입](docs/assets/dsh-output-styles-flow-v5-light.svg)

플러그인 시작 시 내장 스타일과 `stylesDir`의 Markdown 스타일을 로드하고 `watchStyles`가 켜져 있으면 파일 변경을 감시합니다. 사용자가 세션에서 `/style`로 스타일을 선택하면 `output_style` 도메인에 저장되며, 이후 턴마다 `sectionOrder` 순서대로 시스템 프롬프트에 자동 결합됩니다.

## 명령어, 도구 및 UI

| 진입점 | 유형 | 설명 |
|---|---|---|
| `/style` | 슬래시 명령 + Web `popupSelect` | 스타일 선택기를 열거나 지정 스타일로 전환 / 기본 스타일 복원 |
| `/transcript` | 슬래시 명령 | 현재 세션을 Markdown 또는 HTML로 내보내기(`--save` 저장 시 승인 필요) |
| `output.render.*` | 프레젠터 레지스트리 | 규칙에 따라 사용자 정의 출력 프레젠터 등록 및 분배 |

## 구성

가장 자주 쓰는 8개 핵심 설정 키입니다. 전체 11개 설정 키와 타입·기본값은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

| 설정 키 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | 사용자 정의 Markdown 스타일 파일 디렉터리 |
| `maxStyleChars` | `number` | `8000` | 단일 스타일을 시스템 프롬프트에 주입할 최대 문자 수 |
| `defaultStyle` | `string` | `""` | 새 세션의 기본 스타일 이름(Web 핫 수정 지원) |
| `compatJson` | `boolean` | `true` | 기존 JSON 형식 스타일 설정 호환 읽기 여부 |
| `sectionOrder` | `number` | `90` | `systemPrompt.section()` 주입 정렬 가중치 |
| `includeBuiltins` | `boolean` | `true` | 6가지 내장 출력 스타일 로드 여부 |
| `watchStyles` | `boolean` | `true` | `stylesDir` 파일 변경 감시 및 자동 리로드 여부 |
| `rules` | `object[]` | `[]` | 조건별 프레젠터·스타일 매칭 규칙 목록(Web 핫 수정 지원) |

## 보안 경계, 권한 및 알려진 제한 사항

- **선언 권한**: `fs:read`, `fs:write`, `fs:watch`, `storage:read`, `storage:write`, `settings:read`.
- **승인 게이트**: `/transcript --save`로 디스크에 파일을 기록하기 전 반드시 사용자 승인을 거칩니다.
- **문자 수 상한 절단**: `maxStyleChars`를 초과하는 사용자 정의 스타일은 컨텍스트 예산 보호를 위해 잘립니다.

## 호환성

DSH `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` 및 PTC 기본 모드 정렬) · Node `^24.22.3 || >=26.13.1` · 프로토콜 `harness-profile` · 라이선스 `Apache-2.0` · 최근 검증 `dsh-v0.4.1-alpha.1`(2026-12-29)

## 확장 및 고급 활용

- **팀 스타일 템플릿 작성**: `stylesDir` 아래에 `<name>.md`를 추가하고 `watchStyles: true`와 함께 사용하면 재시작 없이 `/style` 선택기에 바로 반영됩니다.
- **기본 스타일 및 규칙 동적 조정**: Web 설정 패널에서 `defaultStyle`이나 `rules`를 바꾸면 즉시 적용되어 프로젝트·역할별 출력 톤 전환에 유용합니다.

## FAQ

**Q: `/style`을 바꾸면 이미 생성된 이전 메시지에도 영향이 있나요?**
아니요. 스타일 지침은 전환 이후의 시스템 프롬프트 조립 단계에만 적용되며 기존 메시지는 그대로 유지됩니다.

**Q: 모델 기본 출력 스타일로 되돌리려면 어떻게 하나요?**
세션에서 `/style`을 입력하고 「끄기(기본값)」를 선택하면 현재 세션의 `output_style` 재정의가 초기화됩니다.

## 생태계 및 상호운용성

`dsh-output-styles`는 PerryLink DSH 플러그인 패밀리의 구성원으로 `dsh-composer-history`, `dsh-translate` 등과 함께 일상 워크플로를 개선할 수 있습니다. 전체 플러그인 목록은 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 공개되어 있습니다.
