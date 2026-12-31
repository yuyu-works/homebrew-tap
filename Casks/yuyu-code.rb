cask "yuyu-code" do
  arch arm: "arm64", intel: "x64"

  version "0.2.17"
  sha256 arm:   "3f0ed0afda4d7af11b0c277ae01e1564ff910f73ffc31226e7636e488de3d68e",
         intel: "af8fb5bae00f638cb26d020a4c26f7d245ae3cee3c48a75f996e070d53b603c1"

  url "https://github.com/yuyu-works/yuyu-code/releases/download/v#{version}/Yuyu-Code-#{version}-#{arch}.dmg"
  name "Yuyu Code"
  name "鱼鱼 Code"
  desc "Workbench for running coding agents side by side"
  homepage "https://code.anzhiyu.com/"

  # The download service names the version everyone gets. GitHub's latest release can be ahead of it
  # while a new version goes out in stages.
  livecheck do
    url "https://yuyu-code-download.anzhiyu.com/latest/download/latest-mac.yml"
    strategy :electron_builder
  end

  auto_updates true
  depends_on macos: :ventura

  app "Yuyu Code.app"

  # ~/.yuyu/worktrees stays: it holds Git worktrees, which can have uncommitted work in them.
  zap trash: [
        "~/.yuyu/agents",
        "~/.yuyu/browser.sock",
        "~/.yuyu/harnesses",
        "~/.yuyu/ssh-known-hosts",
        "~/Library/Application Support/*/*/NativeMessagingHosts/com.anzhiyu.yuyucode.browser.json",
        "~/Library/Application Support/*/NativeMessagingHosts/com.anzhiyu.yuyucode.browser.json",
        "~/Library/Application Support/com.apple.sharedfilelist/com.apple.LSSharedFileList.ApplicationRecentDocuments/com.anzhiyu.yuyucode.sfl*",
        "~/Library/Application Support/Yuyu Code",
        "~/Library/Caches/com.anzhiyu.yuyucode",
        "~/Library/Caches/com.anzhiyu.yuyucode.ShipIt",
        "~/Library/Caches/yuyu-code-updater",
        "~/Library/HTTPStorages/com.anzhiyu.yuyucode",
        "~/Library/Logs/Yuyu Code",
        "~/Library/Preferences/com.anzhiyu.yuyucode.plist",
      ],
      rmdir: "~/.yuyu"
end
