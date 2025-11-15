export const endpoints = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    me: "/users/profile",
  },
  patients: {
    base: "/patients",
    byId: (id: string) => `/patients/${id}`,
  },
  doctors: {
    base: "/doctors",
    byId: (id: string) => `/doctors/${id}`,
  },
  visits: {
    base: "/visits",
    byId: (id: string) => `/visits/${id}`,
    byPatient: (patientId: string) => `/visits/patient/${patientId}`,
  },
  queue: "/queue",
};