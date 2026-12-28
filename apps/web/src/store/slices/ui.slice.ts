import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ErpSkin = 'denim' | 'mill' | 'swatch' | 'loom';
export type ErpTheme = 'light' | 'dark' | 'system';

export interface UiState {
  sidebarCollapsed: boolean;
  skin: ErpSkin;
  theme: ErpTheme;
  commandPaletteOpen: boolean;
}

const initialState: UiState = {
  sidebarCollapsed: false,
  skin: 'denim',
  theme: 'light',
  commandPaletteOpen: false,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload;
    },
    setSkin(state, action: PayloadAction<ErpSkin>) {
      state.skin = action.payload;
    },
    setTheme(state, action: PayloadAction<ErpTheme>) {
      state.theme = action.payload;
    },
    setCommandPaletteOpen(state, action: PayloadAction<boolean>) {
      state.commandPaletteOpen = action.payload;
    },
  },
});

export const {
  toggleSidebar,
  setSidebarCollapsed,
  setSkin,
  setTheme,
  setCommandPaletteOpen,
} = uiSlice.actions;

export const uiReducer = uiSlice.reducer;
