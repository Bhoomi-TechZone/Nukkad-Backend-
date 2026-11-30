import Cookies from "js-cookie";

export const saveToken = (token: string) =>
  Cookies.set("admin_token", token, { expires: 1 });

export const logout = () => {
  Cookies.remove("admin_token");
  window.location.href = "/login";
};