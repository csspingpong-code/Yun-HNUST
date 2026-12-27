# 云游湖科大 · 湖南科技大学校园漫游

用启用图形加速的 Edge 或 Chrome 打开[云游湖科大.html](云游湖科大.html)或[(https://yun-hnust.ccwu.cc/)]，即可游玩。两个入口内容相同。要继续上次的进度，请关闭旧页面，用原来的浏览器打开原路径下的文件。浏览器可能为不同文件路径分别保存进度。

此作品仅供学习交流使用。开源软件，严禁售卖。


## 游玩与拍照

按 P 进入相机，按 Enter 拍照。主菜单和手记中的「我的相册」可查看个人照片。

- 按 P 退出相机。鼠标环顾，WASD 移动，Shift 加速，空格跳跃。鼠标没有锁定时可按住左键拖动。
- 靠近看台、长椅、车站、同学或风铃按 E 互动。坐校车后按 C 换座，E 下车。
- 按 M 打开地图，选地点引导或直接前往。按 B 骑车，V 响铃，空格刹车。跑道计时中按 X 退出。
- R 切换天气，T 切换时间，L 开手电。想看雪天看台，可传送到「第一田径场看台」后按 R 切换至雪天。
- G 切换航拍，空格升高，Q 降低。P 进入相机，滚轮变焦，F 对焦或关闭景深，方括号调曝光，Enter 拍摄，H 隐藏界面。
- J 查看足迹和相册。进度与拍摄记录保存在当前浏览器，喜欢的照片请另存。Tab 调整画质，Esc 暂停或返回。

## 月湖西侧

- 在「立功楼」门前，沿[立德路斑马线](docs/rev4-ligong.jpg)过街，走绿道前往梅花园。
- 从「逸夫教学楼」正门登上台阶，靠近[北侧门廊](docs/rev4-yifu.jpg)的铭牌按 E 阅读。

- 按 M 前往「梅花园」，沿[山坡石阶](docs/rev3hill.png)上行，在天线底座旁按 E 查看铭牌。梅花园已替代师恩石成为十二景之一。
- 选择「逸夫楼站」可到达湖西路旁的[双面站牌](docs/rev3stop.png)，按 E 乘车。

## 北校区漫游

- 按 M 前往「生命科学与健康学院」。正门朝南，转身就是[生科楼与八教之间的路](docs/rev4-biology.jpg)。沿路向东走，或按 B 骑车。
- 从「第十教学楼」往西走，在[连廊西侧](docs/rev4-ten.jpg)上楼梯。桥下可骑车穿过。回到十教向东走，过[荷花池的红桥](docs/rev4-lotus.jpg)，在湖心亭按 E 投石。
- 从「桂花园」沿[北图东侧台阶](docs/rev4-osmanthus.jpg)下到绿道，靠近长椅按 E 坐下。到「樱花园」后，沿[石阶上山](docs/rev4-sakura.jpg)，在亭内按 E 摇风铃。

- 按 M 前往「明湖广场」，从敏行路走进[水泥广场](docs/rev5-ming-square.jpg)，在[雕塑](docs/rev5-ming-statue.jpg)旁沿[两段石阶](docs/rev5-ming-stairs.jpg)下到临水平台。沿湖向西走，可到桂花园下方的[西桥](docs/rev5-ming-west.jpg)。
- 选择「明湖」可直接到[西桥桥头](docs/rev5-ming-night.jpg)。上[湖心岛](docs/rev5-ming-island.jpg)后，靠近亭内长椅按 E 坐下，沿长廊旁的小路到南侧平台按 E 投石。下雪时可在[长廊](docs/rev5-ming-gallery.jpg)里看雪。
- 从「六区八栋」朝南看，沿[环湖步道](docs/rev5-ming-banks.jpg)走到南岸的「生命科学与健康学院」，绕到楼南侧进入门厅。若旧存档的位置被新栏杆或台阶占用，继续漫游时会优先在附近寻找能站立的位置。
- [明湖北路路口](docs/arts-crossing.png)　从国际教育楼向东过街，再向南看，路口东南角就是[美术楼正门](docs/artphoto.png)。

## 地图和素材

根据提供的 2017 年平面图、个人照片和校方公开校园资料创作。距离、局部方位、建筑高度与道路经过游戏化调整。多数楼宇以外观为主。画面中的标语、展板、故事及校车线路为模拟内容。本地图仅供游玩。

资产目录中的原始文件保留不变。离线文件不包含实景相册。校徽与校名图形来自湖南科技大学的[学校标识页](https://www.hnust.edu.cn/xxgk/xxbz/xh/index.htm)和[官网页眉](https://www.hnust.edu.cn/images/logo.svg)。部分材质与天空采用 Poly Haven 的 CC0 资源。Three.js 许可证随 HTML 内嵌。

## 源码维护

使用 Node.js 和 npm，在项目目录执行 `npm ci` 安装依赖。执行 `node scripts/build.mjs --dev` 生成开发版，或执行 `node scripts/build.mjs` 仅生成根目录下的单文件游戏。

更新记录由作者撰写。只有作者明确提供新版本号和文案时，才在 [src/releases.js](src/releases.js) 的 `releases` 数组开头增加记录，保留历史版本。每条记录含版本号 `version`、日期 `date` 和正文 `message`，可另填署名 `credit`、邮箱 `email`。重新打包同一版本不会重复提醒。游戏进度的存档格式版本独立维护。

执行 `node --test scripts/test.mjs` 检查版本提示、星期切换和校园场景，再执行 `node scripts/build.mjs --release` 同步两个正式版入口。
