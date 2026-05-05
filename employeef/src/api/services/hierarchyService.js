import axiosInstance from "../axiosInstance";

// Controller prefix is /api/v1/hierarchy
const BASE = "/api/v1/hierarchy";

/**
 * Normalise raw HierarchyResponse to add convenience aliases.
 *
 * KEY FIX:
 *  - mongoEmployeeId: the Employee's MongoDB _id (used in /subordinates/{managerId})
 *    because HierarchyRepo.findByManager_IdAndDeletedFalse uses the @DBRef Employee._id.
 *  - employeeId: the human-readable "EMP001" ID (for display only)
 *  - roles: alias for roleNames list
 *  - departments: alias for departmentName
 */
const normalise = (node) => {
  if (!node || typeof node !== "object") return node;
  return {
    ...node,
    // mongoEmployeeId is the raw DB _id of the employee — used for /subordinates/{managerId}
    // The backend sets employeeId = employee.getEmployeeId() ("EMP001") in HierarchyMapper.
    // The Hierarchy.manager is a @DBRef Employee, so findByManager_IdAndDeletedFalse
    // uses the Employee's MongoDB ObjectId (_id), not "EMP001".
    // We expose it as mongoEmployeeId so the frontend can pass it correctly.
    mongoEmployeeId: node.mongoEmployeeId || node.id, // fallback to hierarchy id if not present
    departments:  node.departmentName ? [node.departmentName] : [],
    roles:        Array.isArray(node.roleNames) ? node.roleNames : [],
    subordinates: Array.isArray(node.subordinates)
      ? node.subordinates.map(normalise)
      : [],
    // hasSubordinates: keep from backend, default true so expand arrow shows
    hasSubordinates: node.hasSubordinates !== false,
  };
};

const HierarchyService = {
  // GET /api/v1/hierarchy/top-level → List<HierarchyResponse>
  // Returns CEO/top-level nodes (manager === null)
  getRoots: async () => {
    const res = await axiosInstance.get(`${BASE}/top-level`);
    const list = Array.isArray(res.data) ? res.data : [];
    return list.map(normalise);
  },

  // GET /api/v1/hierarchy/subordinates/{managerId}
  // managerId must be the Employee's MongoDB _id (from node.mongoEmployeeId)
  getSubordinates: async (managerId, signal) => {
    const res = await axiosInstance.get(`${BASE}/subordinates/${managerId}`, { signal });
    const list = Array.isArray(res.data) ? res.data : [];
    return list.map(normalise);
  },

  // GET /api/v1/hierarchy/tree/{managerId} → full recursive tree
  getFullTree: async (managerId) => {
    const res = await axiosInstance.get(`${BASE}/tree/${managerId}`);
    return normalise(res.data);
  },

  // GET /api/v1/hierarchy/employee/{employeeId} → HierarchyResponse
  getEmployeeTree: async (employeeId) => {
    const res = await axiosInstance.get(`${BASE}/employee/${employeeId}`);
    return normalise(res.data);
  },

  // POST /api/v1/hierarchy
  assign: async (payload) => {
    const res = await axiosInstance.post(BASE, payload);
    return normalise(res.data);
  },

  // PUT /api/v1/hierarchy/{id}
  update: async (id, payload) => {
    const res = await axiosInstance.put(`${BASE}/${id}`, payload);
    return normalise(res.data);
  },

  // DELETE /api/v1/hierarchy/{id}
  delete: (id) => axiosInstance.delete(`${BASE}/${id}`),
};

export default HierarchyService;

export const getHierarchyRoots = ()                    => HierarchyService.getRoots();
export const getSubordinates   = (managerId, signal)   => HierarchyService.getSubordinates(managerId, signal);
export const getFullTree       = (managerId)            => HierarchyService.getFullTree(managerId);
export const getEmployeeTree   = (employeeId)           => HierarchyService.getEmployeeTree(employeeId);
export const assign            = (payload)              => HierarchyService.assign(payload);
export const update            = (id, payload)          => HierarchyService.update(id, payload);
export const remove            = (id)                   => HierarchyService.delete(id);