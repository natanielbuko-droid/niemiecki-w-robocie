export type Theme = "dark" | "light";

/** kolor paska przeglądarki / okna; musi zgadzać się z --paper w globals.css */
export const THEME_COLOR: Record<Theme, string> = { dark: "#11151b", light: "#f3f4f6" };

/**
 * Wykonywane w <head>, zanim cokolwiek się narysuje – bez tego jasny motyw
 * mignąłby na ciemno przy każdym starcie.
 */
export const THEME_SCRIPT = `try{var t=JSON.parse(localStorage.getItem("niemiecki-w-robocie")).state.settings.theme;if(t==="light")document.documentElement.dataset.theme="light"}catch(e){}`;
