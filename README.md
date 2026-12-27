# 우리 반 천문대

공개된 설계로 되살린 쌍안 망원경 GB-16으로, 오늘 밤 서울 하늘의 천체를 직접 찾아보는 학습 시뮬레이션입니다.

**[바로 열기](https://daniel8824-del.github.io/classroom-observatory/)** (윈도우와 맥의 크롬, 엣지, 사파리)

![망원경 화면](docs/1.jpg)

![접안렌즈로 본 토성](docs/2.jpg)

<sub>토성 사진: NASA, ESA, STScI, A. Simon (NASA-GSFC), CC BY 4.0. 망원경 모형: GB-16 © 2026 Kurt Foster</sub>

![목성의 위성을 여덟 밤 이어 본 관측 공책](docs/3.jpg)

<sub>목성 사진: NASA, ESA, A. Simon (NASA-GSFC), J. DePasquale (STScI)</sub>

## 해 볼 수 있는 것

- 토성, 달, 성운, 은하를 고르면 망원경이 그쪽 하늘로 돌아갑니다. 오늘 밤 서울에서 볼 수 있는 것만 고를 수 있고, 아직 뜨지 않은 천체를 고르면 잘 보이는 시각의 하늘로 맞춰 줍니다. 그 시각은 이름 아래에 나옵니다.
- 초점을 맞추고, 끌어서 가운데로 옮기고, 접안렌즈를 바꿔 가며 봅니다.
- 목성에서 「위성까지 넓게 보기」를 누르면 위성 넷이 그날의 실제 자리에 보입니다. 「하루 뒤」를 누를 때마다 관측 공책에 그날 밤의 그림이 쌓이고, 이어 보면 위성이 목성을 도는 것을 알 수 있습니다.
- 거울을 작게 해 보고, 사진을 오래 찍어 색이 드러나는 것을 봅니다.
- 「진짜 관측 사진」에서 미국의 로봇 망원경이 실제로 찍은 사진과 견줍니다.

## 내려받아 열기

1. 이 쪽 위의 초록색 **Code** 단추를 누르고 **Download ZIP** 을 고릅니다.
2. 받은 압축을 풉니다. 윈도우는 파일을 오른쪽 단추로 눌러 **압축 풀기**, 맥은 두 번 누르면 됩니다.
3. 풀린 폴더에서 `index.html` 을 두 번 누릅니다. 설치할 것이 없습니다.

폴더 안의 파일들은 함께 있어야 합니다. `index.html` 만 따로 꺼내면 열리지 않습니다.

## 고쳐 보기

화면을 만드는 코드는 `source/src` 에, 천체 사진은 `sky` 에 있습니다. [Node.js](https://nodejs.org) 를 설치한 뒤 이 폴더에서 아래를 차례로 칩니다.

```
cd source
npm install
npm run build
```

클로드 같은 AI에게 이 저장소의 주소를 주고 부탁해도 됩니다.

> 이 저장소를 읽고, 서울이 아니라 우리 동네 하늘을 보려면 어디를 고쳐야 하는지 알려줘.

| 파일 | 하는 일 |
|---|---|
| `src/sky.js` | 천체의 목록과 오늘 밤의 자리 |
| `src/moons.js` | 목성 위성 넷의 실제 자리 셈 |
| `src/book.js` | 관측 공책의 그림 |
| `src/optics.js` | 배율과 보이는 넓이 셈 |
| `src/eyepiece.js` | 접안렌즈로 본 모습 |
| `src/scope.js` | 망원경의 움직임과 렌즈 갈아 끼우기 |
| `src/main.js` | 화면의 차례와 단추 |

## 이용 조건

- **코드**: MIT. 자유롭게 쓰고 고칠 수 있습니다. [LICENSE](LICENSE)
- **망원경 모형**: [GB-16](https://github.com/kfost-source/gb16-gregorian-binoscope) © 2026 Kurt Foster, CERN-OHL-P-2.0. 2026-12-26 웹에 맞게 고쳤습니다.
- **천체 사진**: 사진마다 조건이 다릅니다. 삼각형자리은하 두 장과 아령성운 한 장(`sky/m33.js`, `m33W.js`, `m27.js`)은 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 입니다. **비영리로만 쓸 수 있고**, 고쳐서 나눌 때도 같은 조건이어야 합니다. 그래서 이 저장소를 통째로 팔 수 없습니다.
- **진짜 관측 사진**: MicroObservatory, Center for Astrophysics | Harvard & Smithsonian, 공공 영역(CC0)

사진 파일마다의 출처와 이용 조건, 허락문 링크는 [LICENSES.txt](LICENSES.txt) 에 있습니다. 화면의 「이거 진짜예요?」에서도 주요 출처를 볼 수 있습니다.

실제 망원경이나 눈으로 태양을 바로 보면 눈을 다칩니다. 이 시뮬레이션에는 태양이 없습니다.
