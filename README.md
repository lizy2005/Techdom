# Penguin Civilization · Java 后端科技树

一个本地运行的 Java 后端学习地图，包含七个时代与 145 项科技。首次打开从零进度开始。使用滚轮或地图底部的滚动条左右浏览，点击小地图可跳转。

[打开在线版](https://lizy2005.github.io/Techdom/)

## 启动

需要 Node.js 20.19+ 或 22.12+。

```sh
npm ci
npm run dev
```

在浏览器打开 Vite 显示的本地地址。使用 `npm test` 运行测试，`npm run build` 生成 `dist/`，`npm run preview` 预览生产构建。

## 研究规则

- 所有前置科技达到「已理解」或「已掌握」后，该科技开放研究。
- 在科技详情内手动更新状态，勾选实践挑战，并记录学习笔记。挑战勾选用于自我评估。
- 降低前置科技的状态可能重新锁定后续科技。确认后会清除这些后续科技的研究状态，同时保留它们的笔记和挑战记录。
- 完成率 =（已理解数 + 已掌握数）÷ 科技总数。两种状态互斥，每项科技最多计入一次。
- 在「学习存档」导入或导出版本化 JSON，或清空进度。数据保存在当前浏览器的 localStorage 中。

## 目录

```text
src/
  assets/             原创地图纹理
  components/
    tech-tree/        科技地图、节点、连线、自动布局和筛选
    tech-detail/      技术内容、挑战、笔记和状态切换
    dashboard/        文明总览及推荐研究
  data/               七时代内容、依赖及默认进度
  store/              Zustand 状态及本地持久化
  styles/             Tailwind 入口和界面样式
  types/              科技及学习状态模型
  utils/              依赖检测、状态计算及版本化存档校验
```
