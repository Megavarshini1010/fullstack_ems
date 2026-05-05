import axiosInstance from "../axiosInstance";

const BASE = "/api/departments";

const DepartmentService = {
  getAll:   ()         => axiosInstance.get(BASE),
  getById:  (id)       => axiosInstance.get(`${BASE}/${id}`),
  create:   (data)     => axiosInstance.post(BASE, data),
  update:   (id, data) => axiosInstance.put(`${BASE}/${id}`, data),
  delete:   (id)       => axiosInstance.delete(`${BASE}/${id}`),
};

export default DepartmentService;

// Backend returns: { status, message, data: DepartmentResponse[] }
// Axios wraps that in its own .data, so the array is at res.data.data
export const getDepartments = async () => {
  const res = await DepartmentService.getAll();
  const raw = res?.data?.data ?? res?.data?.content ?? res?.data ?? [];
  return Array.isArray(raw) ? raw : [];
};

export const addDepartment = (data) =>
  DepartmentService.create(data).then((r) => r.data);

export const updateDepartment = (id, data) =>
  DepartmentService.update(id, data).then((r) => r.data);

export const deleteDepartmentPermanent = (id) =>
  DepartmentService.delete(id).then((r) => r.data);