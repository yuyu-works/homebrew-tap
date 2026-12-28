cask "yuyu-code" do
  arch arm: "arm64", intel: "x64"

  version "0.2.14"
  sha256 arm:   "503248fd8bef087d5f8cf4deff0b54579a5a02da309bb1b69a66f36b3aae94df",
         intel: "bf37b002a096453f17fb43300b21dd7484f5f5a00059b38ff3bd3087b525df8b"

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
