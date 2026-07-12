export function requireAdmin(req, res, next) {
  if (!["ADMIN", "DESARROLLADOR"].includes(req.user?.tipo_usuario)) {
    return res.status(403).json({ error: "No tienes permisos de administrador" });
  }
  next();
}
