import axiosInstance from "../axiosInstance";

const BASE = "/api/employees";

const EmployeeService = {
  getAll: async (
    page = 0,
    size = 10,
    { search = "", departmentId = "", roleId = "", sortBy = "", sortDir = "" } = {}
  ) => {
    const params = new URLSearchParams({
      page,
      size,
    });

    if (search)       params.append("keyword", search);
    if (departmentId) params.append("departmentId", departmentId);
    if (roleId)       params.append("roleId", roleId);
    if (sortBy)       params.append("sortBy", sortBy);
    if (sortDir)      params.append("sortDir", sortDir);

    const res = await axiosInstance.get(`${BASE}?${params.toString()}`);
    const data = res?.data?.data ?? res?.data; // ApiResponse wrapper: res.data = {status,message,data:Page}

    const formattedContent = (data?.content || []).map((e) => ({
      id: e.id,
      name: e.employeeName,
      salary: e.salary,
      departmentName: e.departmentName || "",
      role:   (e.roleNames ?? e.roles ?? []).join(", ") || "N/A",
      status: e.status ?? "",
    }));

    return {
      content: formattedContent,
      totalPages: data?.totalPages || 0,
      totalElements: data?.totalElements || 0,
    };
  },

  getById: (id) => axiosInstance.get(`${BASE}/${id}`),

  create: (data) =>
    axiosInstance.post(BASE, {
      employeeName: data.name,
      salary: Number(data.salary),
      departmentId: data.departmentId,
      roleIds: [data.roleId],
    }),

  update: (id, data) => axiosInstance.put(`${BASE}/${id}`, data),

  delete: (id) => axiosInstance.delete(`${BASE}/${id}`),

  softDelete: (id) => axiosInstance.delete(`${BASE}/soft-delete/${id}`),
};

export default EmployeeService;

export const addEmployee             = (data)    => EmployeeService.create(data).then((r) => r.data);
export const updateEmployee          = (id, data) => EmployeeService.update(id, data).then((r) => r.data);
export const deleteEmployee          = (id)       => EmployeeService.softDelete(id).then((r) => r.data);
export const deleteEmployeePermanent = (id)       => EmployeeService.delete(id).then((r) => r.data);
export const getEmployees  = (page, size, filters) => EmployeeService.getAll(page, size, filters);
export const getEmployeeById = (id)                => EmployeeService.getById(id).then((r) => r.data); 