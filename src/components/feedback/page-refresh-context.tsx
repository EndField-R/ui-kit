/* eslint-disable react-refresh/only-export-components -- provider and hooks share one small contract */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

type PageRefreshRegistration = {
  label: string
  run: () => Promise<unknown> | unknown
}

type PageRefreshContextValue = {
  registration?: PageRefreshRegistration
  register: (registration?: PageRefreshRegistration) => void
}

const PageRefreshContext = createContext<PageRefreshContextValue | undefined>(
  undefined
)

export function PageRefreshProvider({ children }: { children: ReactNode }) {
  const [registration, setRegistration] = useState<PageRefreshRegistration>()
  const register = useCallback(
    (next?: PageRefreshRegistration) => setRegistration(next),
    []
  )
  return (
    <PageRefreshContext.Provider value={{ registration, register }}>
      {children}
    </PageRefreshContext.Provider>
  )
}

export function usePageRefresh(
  handler: () => Promise<unknown> | unknown,
  label = "刷新当前页面"
) {
  const context = useContext(PageRefreshContext)
  const register = context?.register
  const handlerRef = useRef(handler)
  useEffect(() => {
    handlerRef.current = handler
  }, [handler])

  useEffect(() => {
    if (!register) return
    const registration = {
      label,
      run: () => handlerRef.current(),
    }
    register(registration)
    return () => register(undefined)
  }, [label, register])
}

export function usePageRefreshController() {
  const context = useContext(PageRefreshContext)
  if (!context) {
    throw new Error(
      "usePageRefreshController 必须在 PageRefreshProvider 中使用"
    )
  }
  return context.registration
}
