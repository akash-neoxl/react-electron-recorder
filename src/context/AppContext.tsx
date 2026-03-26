import {createContext, useContext, useState, useCallback, ReactNode} from "react";
import {usePermissions} from "../hooks/usePermissions";
import type {PermissionState, PermissionDeniedState} from "../hooks/usePermissions";

interface AppContextValue
{
  showDialog: (content: ReactNode) => void;
  closeDialog: () => void;
  permissions: PermissionState;
  denied: PermissionDeniedState;
  checking: boolean;
  allGranted: boolean;
  toggleScreen: (checked: boolean) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

interface AppProviderProps
{
  children: ReactNode;
}

export function AppProvider(props: AppProviderProps)
{
  const {children} = props;
  const [dialogContent, setDialogContent] = useState<ReactNode | null>(null);

  const {
    permissions,
    denied,
    checking,
    allGranted,
    toggleScreen,
  } = usePermissions();

  const showDialog = useCallback((content: ReactNode) =>
  {
    setDialogContent(content);
  }, []);

  const closeDialog = useCallback(() =>
  {
    setDialogContent(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        showDialog,
        closeDialog,
        permissions,
        denied,
        checking,
        allGranted,
        toggleScreen,
      }}
    >
      {children}
      {dialogContent}
    </AppContext.Provider>
  );
}

export function useAppCtx(): AppContextValue
{
  const ctx = useContext(AppContext);
  if(!ctx) throw new Error("useAppCtx must be used inside AppProvider");
  return ctx;
}