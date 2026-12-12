# QOJ Workbench

在 Firefox 中用 DOMjudge 风格的界面打 QOJ：提交代码、查看判定、下载样例和附件。

**[下载安装](https://github.com/LittleDrinks/qoj-vp/releases/latest)** · [反馈问题](https://github.com/LittleDrinks/qoj-vp/issues)

唯一支持和验收环境：**Hydro Contest OS 2026**。安装步骤见下载页面。

![Home：比赛进度与提交判定](.github/screenshots/home.png)

<details>
<summary>Problemset：题面、样例与提交入口</summary>

![Problemset：按题目查看题面、下载样例和提交代码](.github/screenshots/problemset.png)

</details>

## 使用

1. 在 Firefox 登录 QOJ，进入比赛的 VP 确认页，点击 **准备比赛文件并打开工作台**。
2. 准备完成后，点击 QOJ 原站 **Start!**；工作台自动采用 QOJ 的开始时间。
3. 在 **Home** 提交和查看判定，在 **Problemset** 打开题面、下载样例或附件。
4. 比赛配置、手动添加样例、归档和删除放在 **Jury**。

助手只在需要时运行，不用手动开启后台服务。关闭页面后，比赛记录和已准备的文件仍保留。

## 在 Firefox 中用命令行交题

在 Hydro Contest OS 安装 QOJ VP 0.4.8 及以上版本，打开 Firefox 并登录 QOJ。

```bash
qoj login --with-browser --browser firefox-esr
qoj contest 3387
submit A.cpp
```

Firefox 已打开时，终端命令由扩展后台处理。独立安装的 [QOJ Submitter](https://github.com/LittleDrinks/qoj-submitter/releases) 需要 0.2.2 及以上版本。

## 在 Chromium 中用命令行交题

运行 `npm ci`、`npm run build:board` 和 `python3 scripts/build/package_chromium.py`。在 Chrome 或 Ego 的扩展管理页开启开发者模式，用 **Load unpacked** 选择生成的 `dist/qoj-vp-chromium` 目录。

在同一个浏览器登录 `qoj.ac`，然后在 [qoj-submitter](https://github.com/LittleDrinks/qoj-submitter) 中运行 `qoj login --with-browser`。绑定比赛后即可运行 `submit a.cpp`。在 Ego 中可以把终端给出的连接链接粘贴到地址栏。

## 许可证

[GPL-2.0-or-later](LICENSE)。DOMjudge 界面与其他依赖保留各自的[来源及许可证](src/firefox/assets/licenses)。

[DOMjudge](https://github.com/DOMjudge/domjudge) · [qoj-submitter](https://github.com/LittleDrinks/qoj-submitter) · [standard-ranklist-utils](https://github.com/algoux/standard-ranklist-utils) · [standard-ranklist-renderer-component](https://github.com/algoux/standard-ranklist-renderer-component) · [rankland-web](https://github.com/algoux/rankland-web)
