# 把晴湾假日发布到 GitHub Pages

这是一个纯静态网站。用 GitHub Pages 从 `main` 分支的根目录发布即可，玩家访问网址就能进入游戏。

## 1. 把项目放到 GitHub

1. 打开 [GitHub 新建仓库](https://github.com/new)，仓库名建议用 `Sunbay`，选择 **Public**。项目已经有 README，新建仓库时不用再生成一份。
2. 在空仓库的 **Quick setup** 区域选择 **uploading an existing file**，将本地 `Sunbay` 文件夹里的文件和 `docs` 文件夹一起拖进去，点击 **Commit changes**。已存在的仓库可用 **Add file → Upload files**。
3. 查看仓库首页：`index.html` 和 7 个 `.js` 文件应直接在最外层。不要上传 ZIP，也不要在仓库里再套一层 `Sunbay` 目录。

如果使用 Git 推送到新建的空仓库，可以在本地项目目录运行下面的命令。把 `YOUR_NAME` 换成 GitHub 用户名，仓库名按实际大小写填写。网页上传和 Git 推送任选一种。

```bash
git init -b main
git add index.html render.js island.js archipelago.js models.js activities.js residents.js game.js README.md docs .nojekyll
git commit -m "Publish Sunbay island game"
git remote add origin https://github.com/YOUR_NAME/Sunbay.git
git push -u origin main
```

## 2. 开启 Pages

1. 打开仓库 **Settings → Pages**。
2. 在 **Build and deployment** 下，将 **Source** 设为 **Deploy from a branch**。
3. 选择 **main** 和 **/ (root)**，点击 **Save**。`docs` 里是说明和截图，游戏入口在根目录。
4. 等待发布完成，回到 **Settings → Pages**，点击 **Visit site**。项目网址通常是 `https://YOUR_NAME.github.io/Sunbay/`，以 GitHub 显示的实际地址为准。

## 3. 给玩家一个能直接打开的入口

- 在仓库首页 **About → ⚙**，把 **Website** 设为上一步的 Pages 网址；如果有 **Use your GitHub Pages website** 选项，也可以直接勾选它。
- 本仓库的[在线试玩](https://polaris-ry.github.io/Sunbay/)入口已写入 `README.md`。如果用自己的仓库部署，请把 `README.md` 和 `index.html` 里的 `https://polaris-ry.github.io/Sunbay/` 换成自己的 Pages 网址。
- 在 **Settings → General → Social preview** 可以上传 `docs/sunbay.jpg` 作为仓库分享封面。
- 用手机或未登录 GitHub 的浏览器打开 Pages 网址，确认能看到农场、打开群岛地图。把这个网址发给朋友即可。仓库地址和 `index.html` 的源码页是给读代码的人用的。

**仓库 Description 可以直接用：**

> 晴湾假日 · Sunbay｜一款打开浏览器就能玩的 3D 海岛生活游戏。开着会飞的跑车送菜，在四座岛上钓鱼、寻宝、逛夜市，拍下自己的旅行明信片。原生 JavaScript + WebGL。

**Topics 建议：** `webgl`、`javascript`、`browser-game`、`3d-game`、`low-poly`、`cozy-game`。

以后把修改提交到 `main`，Pages 会自动重新发布。若页面显示 404，先看仓库 **Actions** 中 Pages 部署是否成功，再确认发布目录是根目录且入口文件名为小写 `index.html`。

[返回游戏介绍](../README.md)
