# SnapMark 받기

**SnapMark**는 화면을 캡처해 화살표·글상자·번호로 설명을 달고, 바로 보내는 Windows용 화면 캡처 도구입니다. 화면 녹화, 단계별 가이드 만들기, 캡처 라이브러리, PC 안에서만 동작하는 AI 도구를 함께 담았습니다.

이 저장소는 **설치 파일을 배포하는 곳**입니다. 최신 버전은 [릴리즈](https://github.com/JeongwooPark/SnapMark-releases/releases/latest)에서 받으세요.

| 파일 | 설명 |
|---|---|
| `SnapMark-<버전>-x64.msi` | 설치 파일. 관리자 권한 없이 현재 사용자에게 설치되고, 이전 버전이 있으면 자동으로 바꿔 설치합니다. |
| `SnapMark-<버전>-x64-portable.zip` | 압축을 풀고 `SnapMark.exe`를 실행하는 무설치판 |
| `SHA256SUMS.txt` | 내려받은 파일 확인용 체크섬 |

- Windows 10(19041 이상) / Windows 11, 64비트
- 필요한 런타임이 모두 들어 있어 따로 설치할 것이 없습니다.
- 설치한 뒤에는 새 버전이 나오면 프로그램이 알려 주고, 누르면 받아서 설치까지 합니다(이 저장소의 릴리즈를 확인하며, 받은 파일은 `SHA256SUMS.txt`로 검증).

## 개인정보
업데이트 확인은 GitHub 공개 API에 최신 버전만 묻고, 사용자 정보는 보내지 않습니다. 캡처와 녹화는 내 PC에만 저장됩니다.

## 라이선스
SnapMark는 (주)스마트플래닝(제작 박정우)이 Apache License 2.0으로 배포합니다. 포함된 구성 요소의 고지는 설치 폴더의 `THIRD-PARTY-NOTICES.md`와 `licenses/` 폴더에 있습니다.
