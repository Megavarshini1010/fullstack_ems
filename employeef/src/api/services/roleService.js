import axiosInstance from "../axiosInstance";

const BASE = "/api/roles";

const RoleService = {
  getAll: async () => {
    const res = await axiosInstance.get(BASE);
    const raw = res?.data?.data ?? res?.data?.content ?? res?.data ?? [];

    return (Array.isArray(raw) ? raw : []).map((r) => ({
      id:             r.id,
      roleName:       r.roleName,       // ✅ keep as roleName (consistent with backend)
      departmentName: r.departmentName,
      departmentId:   r.departmentId,
      createdAt:      r.createdAt,      // ✅ added — needed for side card
      updatedAt:      r.updatedAt,      // ✅ added — needed for side card
    }));
  },

  getById:       (id)       => axiosInstance.get(`${BASE}/${id}`),
  getByDept:     (deptId)   => axiosInstance.get(`${BASE}/department/${deptId}`),
  getEmpCount:   (id)       => axiosInstance.get(`${BASE}/${id}/employee-count`), // ✅ new
  create:        (data)     => axiosInstance.post(BASE, data),
  update:        (id, data) => axiosInstance.put(`${BASE}/${id}`, data),
  delete:        (id)       => axiosInstance.delete(`${BASE}/${id}`),
};

export default RoleService;

export const getRoles            = ()           => RoleService.getAll();
export const addRole             = (data)       => RoleService.create(data).then((r) => r.data);
export const updateRole          = (id, data)   => RoleService.update(id, data).then((r) => r.data);
export const deleteRolePermanent = (id)         => RoleService.delete(id).then((r) => r.data);
export const getRolesByDept      = (deptId)     => RoleService.getByDept(deptId).then((r) => r.data?.data ?? []);