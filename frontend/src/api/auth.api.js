import api from "./axios";

/* =====================================================
   LOGIN
   Backend expects:
   { email, password, tenantSubdomain }
===================================================== */
export const login = async ({ email, password, tenantSubdomain }) => {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const res = await api.post("/auth/login", {
    email,
    password,
    tenantSubdomain
  });

  return res;
};

/* =====================================================
   REGISTER TENANT
===================================================== */
export const registerTenant = async (data) => {
  if (!data) {
    throw new Error("Registration data is required");
  }

  const res = await api.post("/auth/register-tenant", data);
  return res;
};

/* =====================================================
   GET CURRENT USER
===================================================== */
export const getMe = async () => {
  const res = await api.get("/auth/me");
  return res;
};