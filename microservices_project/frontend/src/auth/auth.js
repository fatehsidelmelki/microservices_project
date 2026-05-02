import { jwtDecode } from "jwt-decode"

export const getUser = () => {
  const token = localStorage.getItem("access")
  if (!token) return null

  try {
    return jwtDecode(token)
  } catch {
    return null
  }
}

export const getRole = () => {
  return getUser()?.role
}