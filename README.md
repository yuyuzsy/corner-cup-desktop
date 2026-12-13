<p align="center">
  <img src="ui/cup.png" width="92" height="92" alt="猫耳咖啡杯与心形拉花 · Cat mug with heart-shaped latte art">
</p>

<h1 align="center">街角一杯 · Corner Cup</h1>
<p align="center">
  你专心做事，小羊和小鱼替你看店。休息时回来，看看谁又点了你的招牌。<br>
  Your pixel café stays open while you focus. Come back on your break to see who ordered your signature drink again.
</p>

<p align="center">
  <strong>Windows x64 · v0.18.1</strong><br>
  <a href="https://github.com/yuyuzsy/corner-cup-desktop/releases/download/v0.18.1/Corner-Cup-v0.18.1-Chinese-win-x64.zip"><strong>下载中文版 ZIP</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/yuyuzsy/corner-cup-desktop/releases/download/v0.18.1/Corner-Cup-v0.18.1-English-win-x64.zip"><strong>Download English ZIP</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/yuyuzsy/corner-cup-desktop/releases/latest">版本说明 / Release notes</a>
</p>

![雪天的薄荷花房，三位熟客在窗边喝咖啡 · Three regulars in the Mint Garden café on a snowy morning](docs/screenshots/winter.png)

**第一次打开**　任选一个压缩包，完整解压后运行 `街角一杯.exe` 或 `Corner Cup.exe`，无需安装。两版共用同一家店，随时可在 **设置 → Language** 切换语言。

**First visit**　Download either ZIP, extract the whole folder and launch `Corner Cup.exe` or `街角一杯.exe`. No installation needed. Both versions share your café. Switch languages anytime in **Settings → Language**.

## 桌面上的一杯咖啡 · A tiny focus timer

点顶栏的 **专注**，再点 **↓**，小店就会缩成一只戴耳机的咖啡杯。默认专注 25 分钟、休息 5 分钟。专注时，伙伴照常接单，店里的消息会留到你回来。

Click **Focus**, then **↓** to tuck the café into a tiny mug with headphones. Start with 25 minutes of focus and a 5-minute break, or choose your own intervals in Settings. Your baristas keep serving while messages wait for you.

| 日常时钟 · Clock | 专注中 · Focus | 休息中 · Break |
| :---: | :---: | :---: |
| ![显示本地时间的咖啡杯 · Mug showing local time](docs/screenshots/clock.png) | ![戴耳机的专注杯 · Focus mug wearing headphones](docs/screenshots/focus.png) | ![冒出嫩芽的休息杯 · Break mug with a sprout](docs/screenshots/break.png) |

**拖动** 换位置，**右键** 控制计时，**单击** 回到小店。<br>
**Drag** to move, **right-click** for timer controls or **click** to return to the café.

## 从一杯招牌开始 · Your first signature

林阿姨喜欢冰咖啡，奶只要一点点。试着为她调一杯，起个名字写上黑板，再教给小羊或小鱼。等她下次喝到伙伴做的那杯，去 **手记 → 熟客** 翻翻她的故事。

Auntie Lin likes iced coffee with just a splash of milk. Brew one for her, name it and put it on the board. Teach Yang or Yu to make it. When she tastes their version, open **Journal → Regulars** to see what she remembers.

| 调一杯 · Brew | 配一份点心 · Pair |
| :---: | :---: |
| ![橙香冰咖的试饮反馈 · Tasting notes for an orange iced coffee](docs/screenshots/taste.png) | ![点心柜里的抹茶卷 · Matcha rolls in the pastry case](docs/screenshots/pastries.png) |
| 试饮后再给这杯取名。<br>Taste it before you name it. | 解锁点心柜，选一款小吃搭配咖啡。<br>Unlock the pastry case and pick a snack. |
| **学做手冲 · Pour-over** | **熟客手记 · Regulars** |
| ![分段注水的手冲咖啡 · Pour-over brewing in stages](docs/screenshots/filter.png) | ![林阿姨为杯子量尺寸 · Auntie Lin plans a knitted sleeve](docs/screenshots/lin.png) |
| 程书安想喝一杯不加奶的手冲。<br>Shu'an takes his pour-over black. | 客人记得喝过的那杯，也会带来回礼。<br>Regulars remember their drink and bring gifts. |

## 两种时光，同一家店 · A change of scenery

| 樱桃奶油 · Cherry Cream | 星月书屋 · Moon Library |
| :---: | :---: |
| ![夕阳下的粉色沙发和木桌 · Pink sofa and wooden tables at sunset](docs/screenshots/cherry.png) | ![下雪的夜晚，专注钟在窗底计时 · Focus countdown on a snowy evening](docs/screenshots/evening.png) |

在 **小店** 里免费试摆，喜欢再买。桌椅、地板、灯和摆件可以混搭。窗外的光线跟随本地时间，也可以在设置里手动选一个下雪的夜晚。

Preview décor in **Shop** before spending your earnings. Mix tables, floors, lamps and accessories. The light follows local time, or you can pick a snowy evening in Settings.

## 存档与更新 · Saves and updates

- **升级**　先保存退出旧版，再把新版完整解压到新目录。小店缩到托盘后继续营业，完全退出后下次打开最多补算 2 小时。
- **Updating**　Save and quit the old version, then extract the new one into a fresh folder. The café keeps running in the system tray. After a full exit, it catches up on up to two hours of sales.
- **本机存档 · Local save**　`%APPDATA%\CornerCupCompanion\小店存档.json`

[中文使用说明](使用说明.txt) · [English quick start](QUICKSTART.txt) · [反馈问题 / Report an issue](https://github.com/yuyuzsy/corner-cup-desktop/issues)

<details>
<summary><strong>从源码运行 · Run from source</strong></summary>

Windows x64 · Node.js 22.15+ · npm

```powershell
npm ci
npm start
```

| 命令 / Command | 用途 / Purpose |
| --- | --- |
| `npm run start:en` | 启动英文版 · Start in English |
| `npm test` | 运行逻辑测试 · Run unit tests |
| `npm run test:visual` | 独立测试档检查窗口交互 · Check window controls in a test profile |
| `npm run test:english` | 检查英文小窗和语言切换 · Test the English UI and language switching |
| `npm run icons` | 重新生成图标 · Rebuild pixel icons |
| `npm run package` / `npm run package:en` | 打包中文或英文便携版 · Build the Chinese or English portable app |

[开发记录 / Design notes (中文)](docs/design-history.zh-CN.md) · [图标源码 / Icon source](create-icon.cjs) · [字体来源与许可 / Font credits and licenses](ui/assets/fonts/字体来源.txt)

</details>
