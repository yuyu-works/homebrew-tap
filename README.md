# 鱼鱼 Code 的 Homebrew 安装源

[English](#english) · **简体中文**

[鱼鱼 Code](https://github.com/yuyu-works/yuyu-code) 是编程 Agent 的桌面工作台。macOS 13 或更高版本的 Mac，用这条命令安装：

```sh
brew install --cask yuyu-works/tap/yuyu-code
```

「应用程序」里已经有鱼鱼 Code 的话，加上 `--adopt`，Homebrew 就接管现有的这份。

应用会自己更新，不用在这里升级。新版本放给所有人以后，这里才会跟上，可能比 GitHub 上晚一点。

卸载应用，保留设置和会话：

```sh
brew uninstall --cask yuyu-code
```

加上 `--zap`，设置和会话也会移到废纸篓。`~/.yuyu/worktrees` 里的 Git 工作树始终保留，因为里面可能有还没提交的改动。

遇到问题，请到[鱼鱼 Code 仓库](https://github.com/yuyu-works/yuyu-code/issues/new/choose)提交。

## 许可证

[BSD 2-Clause](./LICENSE)，和 Homebrew 自己的 cask 一样。鱼鱼 Code 本身采用 [AGPL-3.0](https://github.com/yuyu-works/yuyu-code/blob/main/LICENSE)。

## English

[Yuyu Code](https://github.com/yuyu-works/yuyu-code) is a desktop workbench for coding agents. Install it on a Mac with macOS 13 or later:

```sh
brew install --cask yuyu-works/tap/yuyu-code
```

If the app is already in your Applications folder, add `--adopt` and Homebrew takes over that copy.

The app updates itself, so there is nothing to upgrade here. This tap moves to a new version once everyone is offered it, which can be a little after it shows up on GitHub.

To remove the app and keep your settings and sessions:

```sh
brew uninstall --cask yuyu-code
```

Add `--zap` to move those to the Trash as well. Git worktrees in `~/.yuyu/worktrees` are always kept, as they can have work you have not committed.

Please report problems in the [Yuyu Code repository](https://github.com/yuyu-works/yuyu-code/issues/new/choose).

### License

[BSD 2-Clause](./LICENSE), as Homebrew's own casks are. Yuyu Code itself is licensed under the [AGPL-3.0](https://github.com/yuyu-works/yuyu-code/blob/main/LICENSE).
