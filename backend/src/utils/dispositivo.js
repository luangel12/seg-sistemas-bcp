export function getDispositivo(req) {
  const userAgent = req.headers["user-agent"];
  return userAgent ? userAgent.slice(0, 100) : null;
}
