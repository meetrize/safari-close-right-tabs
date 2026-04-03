/**
 * 选项页：读取/更新「关闭右侧标签」命令的快捷键。
 */

/** 须与 manifest.commands 一致；用 _execute_action 才能在 Safari 下走「点工具栏」同一路径。 */
const COMMAND_NAME = "_execute_action";
/**
 * 清单里建议键：Safari 常拒绝「三枚修饰键+字母」（如 Command+Option+Shift+R），会导致扩展加载失败、options 页打不开。
 * 故 mac 默认用 Command+Shift+Y；若要 ⌘⌥⇧R 可在 Safari → 设置 → 扩展 里手动绑定（若系统接受再试「保存」）。
 */
const DEFAULT_MAC = "Command+Shift+Y";

const input = document.getElementById("shortcut");
const saveBtn = document.getElementById("save");
const resetBtn = document.getElementById("reset");
const statusEl = document.getElementById("status");
const currentEl = document.getElementById("current");

function setStatus(msg, kind) {
  statusEl.textContent = msg || "";
  statusEl.className = kind || "";
}

/** Safari/WebKit 未实现；只能用系统「Safari → 设置 → 扩展」改快捷键。 */
function supportsCommandsUpdate() {
  return (
    typeof chrome !== "undefined" &&
    chrome.commands &&
    typeof chrome.commands.update === "function"
  );
}

async function tryCopyShortcut(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) {}
  return false;
}

/**
 * 将 chrome.commands 返回的 suggested_key 转成可读字符串（侧重 mac）。
 */
function formatSuggestedKey(sk) {
  if (!sk) return "（未分配）";
  const raw = typeof sk === "string" ? sk : sk.mac || sk.default || sk.windows || "";
  if (!raw) return "（未分配）";
  // 系统/API 有时仍返回 Alt；在 Mac 上展示为 Option，避免与 ⌥ 混淆。
  return raw.replace(/\bAlt\b/g, "Option");
}

/** 从 manifest 读取本命令在 macOS 上的建议快捷键（不依赖 getAll）。 */
function getDeclaredMacShortcut() {
  try {
    const m = chrome.runtime.getManifest();
    const entry = m.commands && m.commands[COMMAND_NAME];
    if (!entry || !entry.suggested_key) return DEFAULT_MAC;
    return formatSuggestedKey(entry.suggested_key);
  } catch (e) {
    return DEFAULT_MAC;
  }
}

/**
 * Safari 等对 getAll 可能只实现回调态，或根本不返回自定义命令；统一成 Promise。
 * 兼容「仅回调 / 仅 Promise / 两者兼有」，且只 resolve 一次。
 */
function getAllCommandsSafe() {
  return new Promise((resolve) => {
    if (!chrome.commands || typeof chrome.commands.getAll !== "function") {
      resolve([]);
      return;
    }
    let settled = false;
    const finish = (list) => {
      if (settled) return;
      settled = true;
      resolve(Array.isArray(list) ? list : []);
    };
    try {
      const ret = chrome.commands.getAll((list) => {
        if (chrome.runtime.lastError) {
          console.warn("commands.getAll:", chrome.runtime.lastError.message);
          finish([]);
          return;
        }
        finish(list);
      });
      if (ret != null && typeof ret.then === "function") {
        ret.then((list) => finish(list)).catch(() => finish([]));
      }
    } catch (e) {
      console.warn(e);
      finish([]);
    }
  });
}

function pickOurCommand(cmds) {
  if (!cmds || !cmds.length) return null;
  return (
    cmds.find((c) => c.name === COMMAND_NAME) ||
    cmds.find((c) => c.name && c.name.toLowerCase() === COMMAND_NAME.toLowerCase()) ||
    null
  );
}

async function refreshCurrentLabel() {
  const cmds = await getAllCommandsSafe();
  const cmd = pickOurCommand(cmds);
  const declared = getDeclaredMacShortcut();

  if (cmd) {
    const userKey = cmd.shortcut && String(cmd.shortcut).trim();
    if (userKey) {
      currentEl.textContent = formatSuggestedKey(userKey);
    } else {
      currentEl.textContent = `${formatSuggestedKey(cmd.suggested_key || declared)}（当前未绑定快捷键时可在 Safari → 设置 → 扩展 中分配）`;
    }
  } else {
    // Safari 常不把自定义命令列在 getAll 里，仍可正常使用 manifest 默认键。
    currentEl.textContent = `${declared}（清单默认；Safari 可能不在 API 中列出此命令，实际快捷键以「Safari → 设置 → 扩展」为准）`;
  }
}

function normalizeUserShortcut(raw) {
  return raw
    .trim()
    .replace(/\s+/g, "")
    .split("+")
    .filter(Boolean)
    .map((p) => {
      const k = p.toLowerCase();
      if (k === "cmd" || k === "command" || k === "⌘") return "Command";
      if (k === "option" || k === "alt" || k === "⌥") return "Option";
      if (k === "shift" || k === "⇧") return "Shift";
      if (k === "control" || k === "ctrl" || k === "macctrl" || k === "^" || k === "⌃") {
        return k === "macctrl" || k === "^" || k === "⌃" ? "MacCtrl" : "Ctrl";
      }
      return p.length === 1 ? p.toUpperCase() : p;
    })
    .join("+");
}

saveBtn.addEventListener("click", async () => {
  setStatus("");
  const shortcut = normalizeUserShortcut(input.value);
  if (!shortcut) {
    setStatus("请输入快捷键。", "err");
    return;
  }
  if (!supportsCommandsUpdate()) {
    const copied = await tryCopyShortcut(shortcut);
    setStatus(
      "当前浏览器未提供 chrome.commands.update（Safari 如此），无法在页面内写入快捷键。请到 Safari → 设置 → 扩展 → 选中本扩展 → 在快捷键处绑定。" +
        (copied ? " 已将「" + shortcut + "」复制到剪贴板。" : ""),
      "info"
    );
    await refreshCurrentLabel();
    return;
  }
  try {
    await chrome.commands.update({
      name: COMMAND_NAME,
      shortcut,
    });
    setStatus("已保存。", "ok");
    await refreshCurrentLabel();
  } catch (e) {
    const msg =
      (e && e.message) ||
      "保存失败。请在浏览器扩展快捷键设置中手动分配，或检查组合是否符合要求。";
    setStatus(msg, "err");
    await refreshCurrentLabel();
  }
});

resetBtn.addEventListener("click", async () => {
  input.value = DEFAULT_MAC;
  setStatus("");
  if (!supportsCommandsUpdate()) {
    setStatus(
      "输入框已恢复为清单默认「" +
        DEFAULT_MAC +
        "」。Safari 不支持程序写入，请到 Safari → 设置 → 扩展 中手动设为相同组合。",
      "info"
    );
    await refreshCurrentLabel();
    return;
  }
  try {
    await chrome.commands.update({
      name: COMMAND_NAME,
      shortcut: DEFAULT_MAC,
    });
    setStatus("已恢复默认并保存。", "ok");
    await refreshCurrentLabel();
  } catch (e) {
    setStatus(
      (e && e.message) || "无法写入默认快捷键，请在浏览器扩展设置中手动指定。",
      "err"
    );
    await refreshCurrentLabel();
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await refreshCurrentLabel();
    const cmds = await getAllCommandsSafe();
    const cmd = pickOurCommand(cmds);
    if (cmd && (cmd.shortcut || cmd.suggested_key)) {
      input.value = formatSuggestedKey(cmd.shortcut || cmd.suggested_key);
    } else {
      input.value = getDeclaredMacShortcut();
    }
    if (!supportsCommandsUpdate()) {
      saveBtn.title = "Safari：请到 设置 → 扩展 中改键；此处仅提示并复制";
      resetBtn.title = "仅恢复输入框为默认值，无法写入系统";
    }
  } catch (e) {
    currentEl.textContent = "读取失败";
    input.value = getDeclaredMacShortcut();
  }
});
