# Task Relay · 任务接力

[HF Space](https://huggingface.co/spaces/shengtenghou4/task-relay) · **[Live demo · 在线体验](https://shengtenghou4-star.github.io/task-relay/)** · [Download ZIP · 离线包](https://github.com/shengtenghou4-star/task-relay/releases/download/v0.1.0-rc.1/task-relay-v0.1.0-rc.1.zip) · [Feedback](https://github.com/shengtenghou4-star/task-relay/issues)

Simulate a failed test. Resume the chain without delivering completed work twice.

模拟一次测试失败，看看谁被阻塞。续跑时已完成的步骤只交付一次。

**v0.1.0-rc.1 · MIT** · Open `index.html` in a recent desktop browser. No installation, account or network needed for the page. 解压后双击 `index.html`，页面可离线使用。

![Task Relay preview](preview.png)

## Walkthrough / 体验

Run the sample once. The patch succeeds, the test fails, and the report stays blocked. Save the JSON checkpoint, reload this page and import it. Choose **Fix and resume**. The attempt counts are now 1, 2, 1. Independent branches can keep running.

Use 1–200 tasks. Each has a unique `id` (1–64 ASCII letters, digits, underscores, dots or hyphens), optional `needs` with unique predecessor IDs, and optional boolean `failOnce`. Import a task array or a schema 1 checkpoint. Each pass visits a topological order once. Resume replays prior simulated attempts and checks the log for consistency. A checkpoint is editable, not proof of delivery. The simulator never launches commands. Reset starts the edited graph from zero.

示例首轮测试失败，报告被阻塞。保存 JSON 后可以关页，重新打开导入，再点“修复并续跑”。已成功任务不会重复交付。支持自定义依赖图和独立分支，拒绝循环和未知依赖。仅模拟，存档不能作为真实执行凭证。

## Privacy / 隐私

The page stores the selected language locally. The optional usage counter starts off. When enabled, daily counts for opens, actions and exports are kept for 30 UTC calendar days in this browser. Old buckets are pruned on the next read. Enabling counts the current visit. Disable to erase. Usage export contains only totals, version and product ID. No visitor identifiers or analytics server. Workspace contents stay in memory until reload unless you download a file. Browser storage restrictions can block local preferences. Hosting services may keep their own access logs.

页面在本机保存语言偏好。统计默认关闭，开启后仅在当前浏览器保存近 30 个 UTC 日的打开、操作、导出次数。关闭即清除。工作内容不会写入计数器，刷新前请按需导出。

## Build and test / 构建与测试

```sh
python build.py
node test.cjs
```

Python 3.10+, Node.js 22+. Standard libraries only. Edit `core.js`, `ui.js`, `style.css` or `locale.txt`, then rebuild. The tests use synthetic fixtures. For static hosting serve `index.html`. For a Hugging Face static Space, use `hf/README.md` as the Space root README and upload `index.html` alongside it.

Interface languages in translation order: 简体中文, 繁體中文, English, 日本語, 한국어, Español, Français, Deutsch, Português, Русский, العربية. Schema keys, error codes, model names and units remain stable.

