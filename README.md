# K9拼图工坊

[在线使用](https://billcshi.github.io/k9-collage/) · [下载单文件](https://raw.githubusercontent.com/billcshi/k9-collage/main/docs/index.html)

选择九张照片，调整构图、旋转和署名，导出 PNG。无需安装或构建。

**离线使用**：将上面的单文件另存为 `index.html`，断网后用浏览器打开，再选择照片。刷新或关闭前请保存成品。

照片和署名在浏览器中处理，页面不上传文件、不调用远程 API、不含统计脚本。在线打开时 GitHub Pages 仍会收到正常访问请求。署名会出现在导出的海报中。

## 验证

使用 Node.js、playwright-core 和 Chromium，设置 CHROME 为浏览器可执行文件路径，运行 `node audit.cjs`。测试使用合成图片，检查额外请求、存储和离线导出。编辑脚本或样式后需更新 HTML 中对应的 CSP 哈希。

## 许可

项目代码采用 [0BSD](LICENSE)。第三方参考内容及用户照片的权利归各自权利人所有。
