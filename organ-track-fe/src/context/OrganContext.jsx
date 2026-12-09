import { createContext, useContext, useState } from "react";

const OrganContext = createContext();

export function OrganProvider({ children }) {
  const [organ, setOrgan] = useState(null);

  return (
    <OrganContext.Provider value={{ organ, setOrgan }}>
      {children}
    </OrganContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- hook belongs with its provider
export function useOrgan() {
  return useContext(OrganContext);
}
