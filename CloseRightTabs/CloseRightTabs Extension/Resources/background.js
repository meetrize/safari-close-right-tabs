/**
 * 关闭当前窗口中、位于当前活动标签右侧的所有标签。
 */
async function closeTabsToTheRight() {
  try {
    const [activeTab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (!activeTab || activeTab.id === undefined) return;

    const tabs = await chrome.tabs.query({ currentWindow: true });
    const sorted = [...tabs].sort((a, b) => a.index - b.index);
    const idsToRemove = sorted
      .filter((t) => t.index > activeTab.index && t.id !== undefined)
      .map((t) => t.id);
    if (idsToRemove.length > 0) {
      await chrome.tabs.remove(idsToRemove);
    }
  } catch (e) {
    console.error("closeTabsToTheRight:", e);
  }
}

/**
 * 工具栏点击：关闭右侧标签。
 * 快捷键须绑定 manifest 中的 _execute_action（与点击工具栏等价）。
 * Safari 对自定义 command 名往往不触发 onCommand，故不用 close-tabs-right + onCommand。
 */
chrome.action.onClicked.addListener(() => {
  closeTabsToTheRight();
});
