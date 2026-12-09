import { acquireScrollLock } from "@/utils/scrollLock";
import { useEffect } from "react";

export function useModalBodyLock(isOpen: boolean) {
  useEffect(() => {
    if (!isOpen) return;
    const release = acquireScrollLock();
    return release;
  }, [isOpen]);
}
