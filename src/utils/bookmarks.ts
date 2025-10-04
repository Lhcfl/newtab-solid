export function getDisplayName(node: chrome.bookmarks.BookmarkTreeNode) {
  if (node.id === "0") {
    return "Bookmarks";
  }
  return node.title || "untitled";
}