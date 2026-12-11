import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export const useTheodoreMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isMenuOpenRef = useRef(false);
  const isMenuActionRef = useRef(false);
  const wasMenuOpenRef = useRef(false);

  isMenuOpenRef.current = isMenuOpen;

  useEffect(() => {
    isMenuActionRef.current = false;
  }, [isMenuOpen]);

  useEffect(() => {
    wasMenuOpenRef.current = isMenuOpen;
  }, [isMenuOpen]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const nextOpen = event.state?.menuOpen === true;
      setIsMenuOpen(nextOpen);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const toggleMenu = useCallback(() => {
    const currentPath = location.pathname + location.search;
    isMenuActionRef.current = true;

    if (isMenuOpenRef.current) {
      if (window.history.state?.menuOpen === true) {
        navigate(-1);
      } else {
        setIsMenuOpen(false);
      }
    } else {
      const currentState = window.history.state || {};
      // Prevent stacking duplicate `{ menuOpen: true }` entries in history
      if (currentState.menuOpen !== true) {
        window.history.pushState(
          { ...currentState, menuOpen: true },
          "",
          currentPath,
        );
      }
      setIsMenuOpen(true);
    }
  }, [navigate, location.pathname, location.search]);

  const closeMenu = useCallback(
    (isNavigatingAway?: boolean) => {
      if (!isMenuOpenRef.current) return;
      isMenuActionRef.current = true;
      // Strict boolean check prevents accidental React MouseEvent objects from being treated as `true`
      if (isNavigatingAway === true) {
        setIsMenuOpen(false);
      } else if (window.history.state?.menuOpen === true) {
        navigate(-1);
      } else {
        setIsMenuOpen(false);
      }
    },
    [navigate],
  );

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen, closeMenu]);

  return {
    isMenuOpen,
    toggleMenu,
    closeMenu,
    isMenuActionRef,
    wasMenuOpenRef,
  };
};
