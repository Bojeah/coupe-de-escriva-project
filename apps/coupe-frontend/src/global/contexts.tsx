import { createContext } from "react";

export type AppContextType = null | { baseUrl: string };

export const AppContext = createContext<AppContextType>(null);