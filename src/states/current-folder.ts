import { createWithSignal } from "solid-zustand";

interface CurrentFolderState {
  folderId: string | null;
  updateFolderId: (id: string | null) => void;
}

export const useCurrentFolder = createWithSignal<CurrentFolderState>(set => ({
  folderId: localStorage.getItem("currentFolderId"),
  updateFolderId: (id: string | null) => {
    set({ folderId: id });
    if (id == null) {
      localStorage.removeItem("currentFolderId");
    } else {
      localStorage.setItem("currentFolderId", id);
    }
  }
}))