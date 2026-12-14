import { createContext, useContext } from "react";

export const InkContext = createContext(null);

export const useSceneMaterials = () => useContext(InkContext);
