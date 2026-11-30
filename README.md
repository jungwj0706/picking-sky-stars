# 하늘의 별 따기

서울에서 오늘 밤 별 보기 좋은 곳을 찾는 웹 서비스입니다. 지도의 밝은 격자일수록 별을 보기 좋고, 격자를 선택하면 가시성 점수와 하늘 상태, 장소 조건을 볼 수 있습니다.

Python 모델은 오전 6시까지의 기상·미세먼지 관측 자료를 사용해 해당 날짜 22시부터 다음 날 02시까지의 가시성을 예측합니다. 웹은 모델이 계산한 서울권의 모든 250m 격자에 밤 전체 점수를 표시합니다. 오늘 예보가 준비되기 전에는 가장 최근에 생성한 예보와 해당 날짜를 표시합니다.

## 개발 환경에서 실행

```sh
npm ci
npm run dev
```

터미널에 표시된 주소에서 서비스를 엽니다. 지도는 WebGL을 사용합니다. ‘내 위치’는 브라우저에서 위치를 허용한 뒤 사용할 수 있으며, 위치 확인은 HTTPS 또는 로컬 개발 주소에서 동작합니다.

```sh
npm run lint
npm run build
npm run preview
```

## 오늘 밤 예보 생성

웹 저장소와 `picking-sky-stars-model` 저장소를 같은 상위 폴더에 둡니다. 웹 저장소의 `.env` 파일에 기상청 API허브 키 `KMA_KEY`와 공공데이터포털 키 `DATA_KEY`를 설정합니다. `DATA_KEY`로 에어코리아 관측 API에 접근할 수 있어야 합니다. 두 키는 Python 실행 환경에서 사용합니다.

아래 명령은 웹 저장소에서 실행합니다. 처음에는 모델용 가상 환경을 만들고 의존성을 설치합니다.

```sh
python3 -m venv ../picking-sky-stars-model/.venv
../picking-sky-stars-model/.venv/bin/python -m pip install -r ../picking-sky-stars-model/requirements.txt
```

오전 6시 관측 자료가 제공되면 아래 명령으로 해당 날짜의 예보를 갱신합니다. 완료 후 웹을 열거나 ‘예보 새로고침’을 누릅니다.

```sh
../picking-sky-stars-model/.venv/bin/python ../picking-sky-stars-model/export_forecast.py --output public/data/index.json
```

과거 관측 자료로 모델을 확인할 때는 `--historical --date 2025-12-30`을 사용합니다. 이미 계산된 예측 CSV는 `--scores-csv <파일 경로>`로 변환할 수 있습니다. 검증 결과를 따로 보관하려면 `--output`에 다른 경로를 지정합니다.

## GitHub Pages 배포

웹 저장소의 **Settings → Pages → Source**를 **GitHub Actions**로 설정합니다. 배포 워크플로는 한국 시간 오전 7시 15분에 당일 예보를 생성한 뒤 웹을 빌드하여 같은 Pages 주소에 게시합니다. 예보 생성에 실패한 날에는 마지막 배포가 제공됩니다.

웹 저장소의 **Settings → Secrets and variables → Actions**에 `KMA_KEY`와 `DATA_KEY`를 등록합니다. 모델의 저장소 경로와 고정 커밋은 `MODEL_REPOSITORY`, `MODEL_REVISION`으로 지정합니다. 모델 저장소 관리자가 공개 SSH 키를 읽기 전용 Deploy key로 등록하고, 대응하는 비공개 키를 웹 저장소의 `MODEL_REPO_DEPLOY_KEY`에 저장합니다.

처음 배포할 때는 **Actions → 서울 밤하늘 예보 배포 → Run workflow**에서 예보 갱신 옵션을 해제해 저장소에 포함된 모델 예보를 먼저 게시할 수 있습니다. 관측 API와 모델 접근 권한을 설정한 뒤에는 예보 갱신 옵션을 선택하여 오늘 밤 결과를 생성하고 게시합니다.

## 화면 확인

- 1440×900에서 지도, 범례, 오른쪽 지역 상세를 확인합니다.
- 390×844에서 지도, 내 위치 버튼, 하단 지역 상세를 확인합니다. 모바일에서는 두 손가락으로 지도를 확대·축소할 수 있습니다.
- 지도를 확대하면 구 이름에서 행정동 이름으로 바뀌며, 더 확대하면 구와 동 이름이 함께 표시됩니다.
- 지도에서 지역을 눌러 점수와 두 가지 조건을 확인합니다. 키보드로 지도를 선택한 뒤 방향키로 움직이고 Enter를 눌러 가운데 지역을 열 수 있습니다.
- ‘점수 읽는 법’에서 등급 범위를 확인하고 ‘예보 새로고침’을 누를 수 있습니다.

## 예보와 지도 데이터

- 기본으로 포함한 `public/data/index.json`은 모델 저장소의 2026년 11월 28일 예측 결과를 변환한 파일입니다. 필드와 갱신 규칙은 [예보 데이터 형식](docs/data-contract.md)에 있습니다.
- 서울시 구·동 경계는 [southkorea/seoul-maps](https://github.com/southkorea/seoul-maps)의 통계청 SGIS 2013년 경계를 사용합니다. 표시용으로 속성을 정리하고 좌표 정밀도를 줄였습니다. 지도 지명은 같은 경계에서 구한 내부 좌표에 표시합니다. 재배포 라이선스는 [지도 데이터 라이선스](public/geo/LICENSE.txt)에 있습니다.
- 한강은 시안에 맞춰 단순화한 표시용 선입니다. 벡터 타일이나 별도 지도 API 없이 로컬 지도 데이터를 사용합니다.
