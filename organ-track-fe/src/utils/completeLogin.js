/** Save the login token. */
export async function completeLogin(token, setToken) {
  localStorage.setItem("token", token);
  setToken(token);
}
